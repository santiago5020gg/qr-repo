import type { Prisma, PrismaClient } from "@/generated/prisma/client";

const PAGE_SIZE = 20;
const ACTIVITY_PAGE_SIZE = 30;

type CustomerCycle = {
  completedAt: Date | null;
  events: Array<{
    createdAt: Date;
    id?: string;
    type: "ADD" | "REMOVE";
  }>;
  reward?: {
    deliveredAt: Date;
    id: string;
  } | null;
};

export type CustomerListItem = {
  birthDate: string;
  currentStamps: number;
  email: string;
  fullName: string;
  lastVisitAt: string | null;
  membershipId: string;
  phone: string;
  requiredStamps: number;
  totalVisits: number;
};

export type CustomerDetail = CustomerListItem & {
  activity: Array<{
    id: string;
    occurredAt: string;
    type: "STAMP_ADDED" | "STAMP_REMOVED" | "REWARD_DELIVERED";
  }>;
  activityPagination: {
    page: number;
    pageSize: typeof ACTIVITY_PAGE_SIZE;
    total: number;
    totalPages: number;
  };
};

type ListCustomersInput = {
  birthDay?: string;
  birthMonth?: string;
  businessId: string;
  month: string;
  page: number;
  query: string;
};

function countActiveStamps(cycles: CustomerCycle[]) {
  const activeCycle = cycles.find((cycle) => !cycle.completedAt);
  return activeCycle?.events.reduce(
    (count, event) => count + (event.type === "ADD" ? 1 : -1),
    0,
  ) ?? 0;
}

function getActiveAddedEvents(cycles: CustomerCycle[]) {
  return cycles.flatMap((cycle) => {
    const activeAdds: CustomerCycle["events"] = [];
    const events = [...cycle.events].sort(
      (left, right) => (
        left.createdAt.getTime() - right.createdAt.getTime()
        || (left.id ?? "").localeCompare(right.id ?? "")
      ),
    );

    for (const event of events) {
      if (event.type === "ADD") {
        activeAdds.push(event);
      } else {
        activeAdds.pop();
      }
    }

    return activeAdds;
  });
}

function countNetVisits(cycles: CustomerCycle[]) {
  return cycles.flatMap((cycle) => cycle.events).reduce(
    (count, event) => count + (event.type === "ADD" ? 1 : -1),
    0,
  );
}

function toListItem(
  membership: {
    customer: {
      birthDate: Date;
      email: string;
      fullName: string;
      phoneCountryCode: string;
      phoneNumber: string;
    };
    cycles: CustomerCycle[];
    id: string;
  },
  requiredStamps: number,
): CustomerListItem {
  const activeAddedEvents = getActiveAddedEvents(membership.cycles);
  const lastVisit = activeAddedEvents.sort(
    (left, right) => right.createdAt.getTime() - left.createdAt.getTime(),
  )[0];

  return {
    birthDate: membership.customer.birthDate.toISOString().slice(0, 10),
    currentStamps: countActiveStamps(membership.cycles),
    email: membership.customer.email,
    fullName: membership.customer.fullName,
    lastVisitAt: lastVisit?.createdAt.toISOString() ?? null,
    membershipId: membership.id,
    phone: `${membership.customer.phoneCountryCode} ${membership.customer.phoneNumber}`,
    requiredStamps,
    totalVisits: countNetVisits(membership.cycles),
  };
}

function getRegistrationRange(month: string) {
  if (!/^\d{4}-\d{2}$/.test(month)) return undefined;
  const [year, monthNumber] = month.split("-").map(Number);
  return {
    gte: new Date(Date.UTC(year, monthNumber - 1, 1)),
    lt: new Date(Date.UTC(year, monthNumber, 1)),
  };
}

function getCustomerFilter(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return undefined;
  const phone = trimmed.replace(/\D/g, "");
  return {
    OR: [
      { fullName: { contains: trimmed, mode: "insensitive" as const } },
      { email: { contains: trimmed, mode: "insensitive" as const } },
      ...(phone ? [{ phoneNumber: { contains: phone } }] : []),
    ],
  };
}

function getNumberFilter(value: string | undefined, minimum: number, maximum: number) {
  if (!value || value === "all") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= minimum && parsed <= maximum ? parsed : undefined;
}

function matchesBirthday(
  birthDate: Date,
  birthMonth: number | undefined,
  birthDay: number | undefined,
) {
  if (!birthMonth) return true;
  const month = birthDate.getUTCMonth() + 1;
  const day = birthDate.getUTCDate();
  return month === birthMonth && (!birthDay || day === birthDay);
}

export async function listCustomers(
  prisma: PrismaClient,
  { birthDay, birthMonth, businessId, month, page, query }: ListCustomersInput,
) {
  const registrationRange = getRegistrationRange(month);
  const customerFilter = getCustomerFilter(query);
  const birthdayMonthFilter = getNumberFilter(birthMonth, 1, 12);
  const birthdayDayFilter = birthdayMonthFilter ? getNumberFilter(birthDay, 1, 31) : undefined;
  const shouldFilterBirthday = Boolean(birthdayMonthFilter);
  const where: Prisma.MembershipWhereInput = {
    businessId,
    ...(registrationRange ? { createdAt: registrationRange } : {}),
    ...(customerFilter ? { customer: customerFilter } : {}),
  };
  const [requiredProgram, total, memberships] = await Promise.all([
    prisma.loyaltyProgram.findUnique({
      where: { businessId },
      select: { requiredStamps: true },
    }),
    shouldFilterBirthday ? Promise.resolve(0) : prisma.membership.count({ where }),
    prisma.membership.findMany({
      orderBy: { createdAt: "desc" },
      ...(shouldFilterBirthday ? {} : {
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      where,
      select: {
        customer: {
          select: {
            birthDate: true,
            email: true,
            fullName: true,
            phoneCountryCode: true,
            phoneNumber: true,
          },
        },
        cycles: {
          select: {
            completedAt: true,
            events: {
              select: { createdAt: true, id: true, type: true },
            },
          },
        },
        id: true,
      },
    }),
  ]);
  const requiredStamps = requiredProgram?.requiredStamps ?? 0;
  const filteredMemberships = shouldFilterBirthday
    ? memberships.filter((membership) => matchesBirthday(
        membership.customer.birthDate,
        birthdayMonthFilter,
        birthdayDayFilter,
      ))
    : memberships;
  const pageMemberships = shouldFilterBirthday
    ? filteredMemberships.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filteredMemberships;

  return {
    items: pageMemberships.map((membership) => toListItem(membership, requiredStamps)),
    page,
    pageSize: PAGE_SIZE,
    total: shouldFilterBirthday ? filteredMemberships.length : total,
  };
}

export async function getCustomerDetail(
  prisma: PrismaClient,
  businessId: string,
  membershipId: string,
  activityPage: number,
): Promise<CustomerDetail | null> {
  const [program, membership] = await Promise.all([
    prisma.loyaltyProgram.findUnique({
      where: { businessId },
      select: { requiredStamps: true },
    }),
    prisma.membership.findFirst({
      where: { businessId, id: membershipId },
      select: {
        customer: {
          select: {
            birthDate: true,
            email: true,
            fullName: true,
            phoneCountryCode: true,
            phoneNumber: true,
          },
        },
        cycles: {
          select: {
            completedAt: true,
            events: {
              select: { createdAt: true, id: true, type: true },
            },
            reward: {
              select: { deliveredAt: true, id: true },
            },
          },
        },
        id: true,
      },
    }),
  ]);
  if (!membership) return null;

  const allActivity = membership.cycles.flatMap((cycle) => [
    ...cycle.events.map((event) => ({
      id: event.id,
      occurredAt: event.createdAt.toISOString(),
      type: event.type === "ADD" ? "STAMP_ADDED" as const : "STAMP_REMOVED" as const,
    })),
    ...(cycle.reward
      ? [{
          id: cycle.reward.id,
          occurredAt: cycle.reward.deliveredAt.toISOString(),
          type: "REWARD_DELIVERED" as const,
        }]
      : []),
  ]).sort((left, right) => (
    right.occurredAt.localeCompare(left.occurredAt)
    || right.id.localeCompare(left.id)
  ));
  const total = allActivity.length;
  const activity = allActivity.slice(
    (activityPage - 1) * ACTIVITY_PAGE_SIZE,
    activityPage * ACTIVITY_PAGE_SIZE,
  );

  return {
    ...toListItem(membership, program?.requiredStamps ?? 0),
    activity,
    activityPagination: {
      page: activityPage,
      pageSize: ACTIVITY_PAGE_SIZE,
      total,
      totalPages: Math.ceil(total / ACTIVITY_PAGE_SIZE),
    },
  };
}
