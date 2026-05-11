const API = "http://localhost:3000/alumnos"

const form          = document.getElementById("form-alumno");
const inputId       = document.getElementById("id");
const inputNombre   = document.getElementById("nombre");
const inputApellido = document.getElementById("apellido");
const inputEdad     = document.getElementById("edad");
const inputEmail    = document.getElementById("email");
const selectComision = document.getElementById("comision");
const checkActivo   = document.getElementById("activo");
const btnCancelar   = document.getElementById("btn-cancelar");
const formTitulo    = document.getElementById("form-titulo");
const lista         = document.getElementById("lista-alumnos");
const contador      = document.getElementById("contador");
const mensajeDiv    = document.getElementById("mensaje");

let editandoId = null;

cargarAlumnos();
async function cargarAlumnos(){
    try{
        const res = await fetch(API);
        if (!res.ok) throw new Error("error al cargar alumnos");

        const alumnos =await res.json(); 

        renderList(alumnos);
    }
    catch(error){
        lista.innerHTML = `<p class="cargando" style="color:red">No se pudo conectar con el servidor</p>`;
    
    }
}

function renderList(alumnos){
    contador.textContent=alumnos.length;
    lista.innerHTML = alumnos.map(a => crearCardHTML(a)).join("");
    if(alumnos.length === 0) {
        lista.innerHTML = `<p class="cargando"> No hay alumnos</p>`;
        return; 
    }

    lista.innerHTML= alumnos
    .map((a)=> crearCardHTML(a)) 



     alumnos.forEach((a) => {
    document.getElementById(`btn-editar-${a.id}`)
      .addEventListener("click", () => prepararEdicion(a));
 
    document.getElementById(`btn-eliminar-${a.id}`)
      .addEventListener("click", () => eliminarAlumno(a.id));
  });
}

function crearCardHTML(a){                        
     return `                                       
    <div class="card ${a.activo ? "" : "inactivo"}">  
      <div class="card-nombre">${a.nombre} ${a.apellido}</div>
      <div class="card-info">
         ${a.email}<br>
          ${a.edad} años
      </div>
      <div class="card-tags">
        <span class="tag tag-comision">Comisión ${a.comision}</span>
        <span class="tag ${a.activo ? "tag-activo" : "tag-inactivo"}">
          ${a.activo ? "Activo" : "Inactivo"}
        </span>
      </div>
      <div class="card-actions">
        <button class="btn-editar"   id="btn-editar-${a.id}">Editar</button>
        <button class="btn-eliminar" id="btn-eliminar-${a.id}">Eliminar</button>
      </div>
    </div>
    `;
}

function validarForm(){
      [inputNombre, inputApellido, inputEmail].forEach(
        i => i.classList.remove("error")
    ); 

    let valido = true;

    if (!inputNombre.value.trim()) {
    inputNombre.classList.add("error");
    valido = false;
  }
  if (!inputApellido.value.trim()) {
    inputApellido.classList.add("error");
    valido = false;
  }
  if (!inputEmail.value.trim()) {
    inputEmail.classList.add("error");
    valido = false;
  }

  if(!valido) mostrarMensaje("completar los campos obligatorios", false);
  return valido;
}

    
form.addEventListener("submit", async (e) => {
  e.preventDefault();
 
  if (!validarForm()) 
    return;
 
    const alumno = {
    nombre:   inputNombre.value.trim(),
    apellido: inputApellido.value.trim(),
    edad:     parseInt(inputEdad.value) || 0,
    email:    inputEmail.value.trim(),
    comision: selectComision.value,
    activo:   checkActivo.checked,
  };
 
  if (editandoId) {
    await editarAlumno(editandoId, alumno);
  } else {
    await crearAlumno(alumno);
  }
});

async function crearAlumno(alumno) {
  try {
    const res = await fetch(API, {
      method: "POST",

      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(alumno),
    });
 
    if (!res.ok) throw new Error();
 
    mostrarMensaje("Alumno agregado correctamente", true);
    resetForm();
    cargarAlumnos(); 
  } catch {
    mostrarMensaje("Error", false);
  }
}


function prepararEdicion(alumno) {
  editandoId = alumno.id;
 
  inputId.value           = alumno.id;
  inputNombre.value       = alumno.nombre;
  inputApellido.value     = alumno.apellido;
  inputEdad.value         = alumno.edad;
  inputEmail.value        = alumno.email;
  selectComision.value    = alumno.comision;
  checkActivo.checked     = alumno.activo;
 
  formTitulo.textContent = "Editar Alumno";
  btnCancelar.classList.remove("hidden");
 
  form.scrollIntoView({ behavior: "smooth" });
}

async function editarAlumno(id, alumno) {
  try {
    const res = await fetch(`${API}/${id}`, { 
      method: "PUT", 
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(alumno),
    });
 
    if (!res.ok) throw new Error();
 
    mostrarMensaje("Alumno actualizado correctamente", true);
    resetForm();
    cargarAlumnos();
  } catch {
    mostrarMensaje("Error", false);
  }
}

async function eliminarAlumno(id) {
    const confirmado = confirm("Estas seguro de que queres eliminar este alumno?");
  if (!confirmado) return;
 
  try {
    const res = await fetch(`${API}/${id}`, {
      method: "DELETE", 
    });
 
    if (!res.ok) throw new Error();
 
    mostrarMensaje("Alumno eliminado", true);
    cargarAlumnos();
  } catch {
    mostrarMensaje("Error", false);
  }
}

btnCancelar.addEventListener("click", resetForm);
 
function resetForm() {
  editandoId = null;
  form.reset();               
  checkActivo.checked = true;
  inputId.value = "";
  formTitulo.textContent = "Agregar Alumno";
  btnCancelar.classList.add("hidden");
  [inputNombre, inputApellido, inputEmail].forEach(
    i => i.classList.remove("error")
);
}
 
function mostrarMensaje(texto, esExito) {
  mensajeDiv.textContent = texto;
  mensajeDiv.className   = esExito ? "ok" : "err";
 

  setTimeout(() => {
    mensajeDiv.textContent = "";
    mensajeDiv.className   = "";
  }, 3000);
}



