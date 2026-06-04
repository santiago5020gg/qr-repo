<Context>
    actualmente la estructura general del proyecto esta documentada en C:\Users\ybeat\Documents\Anthony\qr\app\AGENTS.md.
    clientes esta en http://localhost:3000/panel/clientes. cuando la persona le da click en algun cliente de la tabla,
    se abre un modal,con los sellos que tiene actualmente el cliente. abajo aparece la actividad reciente. el usuario cuando llena todos los sellos, este se resetea , se actualiza en actividad reciente y aumenta el numero de visitas
</Context>

<Task>
    armar un blueprint detallado y un todo de la siguiente funcionalidad...Cuando el usuario  le de click al ultimo sello que falta para completar la cantidad de sellos, debe de aparecer abajo un registro a como esta actualmente Actividad reciente, con dia/mes/año hora, ademas debe aparecer sello agregado o recompensa dada con paginacion. se muestran registros de 30 en 30 en actividad reciente.
    si la persona quita sello, debe quitarle la visita , si lo pone suma la visita, actualmente cuando le quitas el sello no quita la visita 
</Task>

<Criteria>
    0. Armar un blueprint definiendo la fase y las subtasks de esa fase, con el objetivo de cumplir con la tarea. 
    1. armar un TODO de ese blueprint con las tareas pendientes por realizar y las realizadas.
    2. por cada fase terminada , no avanzar mas a la siguiente fase, parar el trabajo, ya que el usuario por cada fase limpiara el contexto para cada sesion de codex.
    3. por cada fase terminada, el usuario limpiara el contexto para cada sesion de codex, por lo que se debe de guardar el avance en un TODO, para que el usuario pueda continuar con la siguiente fase y codex entienda en donde quedo y que se hizo en la fase anterior.
    4. no empezar ninguna fase ni trabajo, solo haz el blueprint y el TODO, ya que el usuario una vez tu termines, el limpiara el contexto.
    4. si el usuario quita el sello, se quita la visita.
    5. actividad reciente debe estar ordenada de forma descendente o del mas reciente con dia/mes/año hora, ademas debe aparecer sello agregado o recompensa dada con paginacion. se muestran registros de 30 en 30 en actividad reciente.
</Criteria>

<Instructions>
   1. 
</Instructions>


<Output>
    1 un blueprint detallado con las fases y subtasks para implementar la funcionalidad descrita.
    2 un TODO con las tareas pendientes y realizadas para cada fase.
<Output>