// --- VARIABLES GLOBALES DEL JUEGO ---
let piezaSeleccionada = null;
let piezasCorrectas = 0;
let seleccionActual = []; // <--- AGREGA ESTA LÍNEA QUE FALTABA
const TOTAL_PIEZAS = 9;

// --- FUNCIÓN GENÉRICA PARA CAMBIAR PANTALLAS (YA LA TENÍAS) ---
function mostrarPantalla(idPantalla) {
    const pantallas = document.querySelectorAll('.screen');
    pantallas.forEach(p => p.classList.add('oculto'));
    document.getElementById(idPantalla).classList.remove('oculto');
    
    // Si volvemos al menú, cerramos modales abiertos
    if(idPantalla === 'pantalla-niveles') {
        document.getElementById('info-modal').classList.add('oculto');
        document.getElementById('result-modal').classList.add('oculto');
    }
}

// --- INICIAR EL JUEGO (RECORTAR Y DESORDENAR) ---
function iniciarJuego(idPantalla, rutaImagen) {
    mostrarPantalla(idPantalla);
    
    // Reiniciar contadores
    piezasCorrectas = 0;
    piezaSeleccionada = null;

    const tablero = document.getElementById('tablero');
    const contIzq = document.getElementById('piezas-izq');
    const contDer = document.getElementById('piezas-der');

    // Limpiar contenidos anteriores
    tablero.innerHTML = '';
    contIzq.innerHTML = '';
    // No limpiamos contDer entero porque tiene el botón de info
    const piezasExistentesDer = contDer.querySelectorAll('.pieza');
    piezasExistentesDer.forEach(p => p.remove());

    // 1. Crear los 9 espacios vacíos en el tablero (Silueta)
    for (let i = 0; i < TOTAL_PIEZAS; i++) {
        const espacio = document.createElement('div');
        espacio.className = 'espacio';
        espacio.dataset.id = i; // ID para verificar la pieza correcta
        
        // Agregar eventos de DROP a cada espacio
        espacio.addEventListener('dragover', dragOver);
        espacio.addEventListener('dragenter', dragEnter);
        espacio.addEventListener('dragleave', dragLeave);
        espacio.addEventListener('drop', dragDrop);
        
        tablero.appendChild(espacio);
    }

    // 2. Crear las 9 piezas con el recorte CSS
    let piezasArray = [];
    for (let i = 0; i < TOTAL_PIEZAS; i++) {
        const pieza = document.createElement('div');
        pieza.className = 'pieza';
        pieza.id = `pieza-${i}`;
        pieza.dataset.id = i; // ID que debe coincidir con el espacio
        pieza.draggable = true;
        
        // Definir la imagen y el recorte (background-position)
        pieza.style.backgroundImage = `url('${rutaImagen}')`;
        
        // Calcular la posición (3x3 grid)
        // Ejemplo: pieza 0: (0,0), pieza 1: (-100, 0), pieza 3: (0, -100)
        const x = (i % 3) * 100;
        const y = Math.floor(i / 3) * 100;
        pieza.style.backgroundPosition = `-${x}px -${y}px`;

        // Agregar eventos de DRAG a cada pieza
        pieza.addEventListener('dragstart', dragStart);
        pieza.addEventListener('dragend', dragEnd);

        piezasArray.push(pieza);
    }

    // 3. Desordenar las piezas (Shuffle)
    piezasArray.sort(() => Math.random() - 0.5);

    // 4. Colocar las piezas desordenadas en los laterales (5 izq, 4 der)
    piezasArray.forEach((pieza, index) => {
        if (index < 5) {
            contIzq.appendChild(pieza);
        } else {
            contDer.appendChild(pieza);
        }
    });
}

// --- LÓGICA DE DRAG AND DROP (ARRASTRAR Y SOLTAR) ---

function dragStart(e) {
    piezaSeleccionada = e.target;
    // Pequeño truco para que la pieza original se vea semi-transparente al arrastrar
    setTimeout(() => piezaSeleccionada.classList.add('dragging'), 0);
}

function dragEnd() {
    piezaSeleccionada.classList.remove('dragging');
}

function dragOver(e) {
    e.preventDefault(); // Necesario para permitir el drop
}

function dragEnter(e) {
    e.preventDefault();
    if(e.target.className === 'espacio') {
        e.target.classList.add('hovered');
    }
}

function dragLeave(e) {
    if(e.target.className === 'espacio hovered') {
        e.target.classList.remove('hovered');
    }
}

function dragDrop(e) {
    const espacioDestino = e.target;
    espacioDestino.classList.remove('hovered');

    if (espacioDestino.classList.contains('espacio') && espacioDestino.children.length === 0) {
        // Movemos la pieza
        espacioDestino.appendChild(piezaSeleccionada);
        
        // Ejecutamos la revisión física del tablero
        checkVictoria();
    }
}


// --- VERIFICACIÓN DE VICTORIA Y MODALES ---

function checkVictoria() {
    const espacios = document.querySelectorAll('.espacio');
    let aciertosReales = 0;

    espacios.forEach(espacio => {
        const pieza = espacio.children[0]; // Miramos si hay una pieza dentro del cuadro
        if (pieza && pieza.dataset.id === espacio.dataset.id) {
            aciertosReales++;
        }
    });

    console.log("Aciertos detectados:", aciertosReales);

    if (aciertosReales === TOTAL_PIEZAS) {
        // Importante pasarle 'nivel1' para que sepa a dónde ir después
        mostrarModalResultado(true, 'nivel1');
    }
}

function mostrarModalResultado(esVictoria) {
    const modal = document.getElementById('result-modal');
    const titulo = document.getElementById('result-titulo');
    const texto = document.getElementById('result-texto');
    const botonesDiv = document.getElementById('result-buttons');

    modal.classList.remove('oculto');
    botonesDiv.innerHTML = ''; // Limpiar botones anteriores

    if (esVictoria) {
        titulo.innerText = '¡Felicidades! 🎉';
        texto.innerText = '¡Completaste el rompecabezas correctamente!';
        
        const btnCont = document.createElement('button');
        btnCont.className = 'btn-modal btn-continuar';
        btnCont.innerText = 'Continuar al Nivel 2';
        btnCont.onclick = () => {
            modal.classList.add('oculto');
            // Aquí llamas a tu función de la sopa de letras
            iniciarSopaDeLetras(); 
        };
        botonesDiv.appendChild(btnCont);

    } 
}

// --- VENTANA FLOTANTE DE INFORMACIÓN ---
function toggleInfo() {
    const modal = document.getElementById('info-modal');
    modal.classList.toggle('oculto');
}

// ==========================================
// LÓGICA NIVEL 2: SOPA DE LETRAS (CORREGIDA)
// ==========================================

const PALABRAS_NIVEL2 = [
    "HITLER",
    "TRATADO",
    "ALEMANIA",
    "INVASION",
    "NAZISMO",
    "ALIADOS",
    "MUERTES",
    "EJERCITO",
    "JAPON",
    "GENOCIDIO"
];

function iniciarSopaDeLetras() {
    mostrarPantalla('pantalla-nivel2');
    const container = document.getElementById('sopa-container');
    if (!container) return;
    
    container.innerHTML = '';
    seleccionActual = [];

    // Matriz 12x12
    const matriz = [
        ['H','I','T','L','E','R','X','J','A','P','O','N'],
        ['A','L','I','A','D','O','S','N','J','Y','G','N'],
        ['T','R','A','T','A','D','O','M','A','N','I','A'],
        ['B','A','N','T','N','N','T','J','A','W','Q','D'],
        ['G','E','N','O','C','I','D','I','O','L','O','E'],
        ['A','U','I','N','G','O','L','I','E','E','R','J'],
        ['A','L','E','M','A','N','I','A','A','I','D','E'],
        ['W','U','C','Q','A','A','G','E','O','A','A','R'],
        ['N','A','Z','I','S','M','O','R','Z','I','R','C'],
        ['D','K','U','S','K','U','R','A','U','I','J','I'],
        ['I','N','V','A','S','I','O','N','Q','G','I','T'],
        ['M','U','E','R','T','E','S','D','I','I','C','O']
    ];

   matriz.forEach((fila) => {
        fila.forEach((letra) => {
            const div = document.createElement('div');
            div.className = 'letra';
            div.innerText = letra;
            
            // Eventos para PC
            div.onmousedown = iniciarSeleccion;
            div.onmouseover = expandirSeleccion;

            // --- SOPORTE PARA CELULAR ---
            div.addEventListener('touchstart', (e) => {
                e.preventDefault(); // Evita que la pantalla se mueva al tocar
                iniciarSeleccion({ target: div });
            });

            div.addEventListener('touchmove', (e) => {
                e.preventDefault();
                // Detecta qué letra está bajo el dedo
                const touch = e.touches[0];
                const elementoBajoDedo = document.elementFromPoint(touch.clientX, touch.clientY);
                
                if (elementoBajoDedo && elementoBajoDedo.classList.contains('letra')) {
                    expandirSeleccion({ target: elementoBajoDedo, buttons: 1 });
                }
            });

            div.addEventListener('touchend', finalizarSeleccion);
            // ----------------------------
            
            container.appendChild(div);
        });
    });

    // IMPORTANTE: Esto asegura que si sueltas el mouse fuera de la sopa, se procese la palabra
    document.addEventListener("mouseup", finalizarSeleccion);
}

function iniciarSeleccion(e) {
    seleccionActual = [e.target];
    e.target.classList.add('seleccionada');
}

function expandirSeleccion(e) {
    if (e.buttons === 1 
        && !seleccionActual.includes(e.target) 
        && !e.target.classList.contains('encontrada')) {

        seleccionActual.push(e.target);
        e.target.classList.add('seleccionada');
    }
}


function finalizarSeleccion() {
    if (seleccionActual.length === 0) return;

    const palabraFormada = seleccionActual.map(div => div.innerText).join('');
    const palabraInversa = palabraFormada.split('').reverse().join('');

    const encontrada = PALABRAS_NIVEL2.find(
        p => p === palabraFormada || p === palabraInversa
    );

    if (encontrada) {
        // ✅ Marcar SOLO las correctas
        seleccionActual.forEach(div => {
            div.classList.remove('seleccionada');
            div.classList.add('encontrada');
        });

        // ✅ Tachar palabra
        const itemLista = document.getElementById(`word-${encontrada}`);
        if (itemLista && !itemLista.classList.contains('palabra-tachada')) {
            itemLista.classList.add('palabra-tachada');
        }

        verificarVictoriaSopa();

    } else {
        // ❌ Si NO es válida → limpiar todo
        seleccionActual.forEach(div => {
            div.classList.remove('seleccionada');
        });
    }

    seleccionActual = [];
}

function verificarVictoriaSopa() {
    // Contamos cuántas palabras de la lista lateral ya tienen la raya
    const tachadas = document.querySelectorAll('.palabra-tachada').length;
    
    if (tachadas === 10) {
        mostrarModalResultado(true, 'nivel2');
    }
}

// ==========================================
// FUNCIÓN DE MODAL UNIFICADA
// ==========================================

function mostrarModalResultado(esVictoria, origen) {
    const modal = document.getElementById('result-modal');
    const titulo = document.getElementById('result-titulo');
    const texto = document.getElementById('result-texto');
    const botonesDiv = document.getElementById('result-buttons');

    if (!modal) return;

    modal.classList.remove('oculto');
    botonesDiv.innerHTML = ''; // Limpiar botones

    if (esVictoria) {
        titulo.innerText = '¡Felicidades! 🎉';
        
        if (origen === 'nivel2') {
            texto.innerText = 'Completaste la sopa de letras correctamente.';
            
            // Botón para Nivel 3
            const btnNivel3 = document.createElement('button');
            btnNivel3.className = 'btn-modal btn-continuar';
            btnNivel3.innerText = 'Continuar al Nivel 3';
            btnNivel3.onclick = () => {
                modal.classList.add('oculto');
                // Aquí podrías llamar a iniciarNivel3() cuando lo tengas listo
                iniciarNivel3(); 
                mostrarPantalla('pantalla-niveles');
            };
            botonesDiv.appendChild(btnNivel3);
        } else {
            // Caso por si vienes del Nivel 1
            texto.innerText = 'El rompecabezas está completo.';
            const btnNivel2 = document.createElement('button');
            btnNivel2.className = 'btn-modal btn-continuar';
            btnNivel2.innerText = 'Ir al Nivel 2';
            btnNivel2.onclick = () => {
                modal.classList.add('oculto');
                iniciarSopaDeLetras();
            };
            botonesDiv.appendChild(btnNivel2);
        }
    }
}

// ==========================================
// NIVEL 3: PERSONAJES
// ==========================================

const PERSONAJES_NIVEL3 = [
    { id: "hitler", img: "../ASSETS/Hitler_Imagen.png", desc: "Dictador de la Alemania nazi; inició la invasión de Europa y fue responsable del Holocausto, se suicidó en 1945." },
    { id: "churchill", img: "../ASSETS/Churchill_Imagen.png", desc: "Primer Ministro británico; lideró la resistencia del Reino Unido contra los bombardeos nazis." },
    { id: "goebbels", img: "../ASSETS/Goebbels_Imagen.png", desc: "Mano derecha de Hitler y ministro de Propaganda nazi; manipuló la opinión pública para mantener el apoyo total a la guerra." },
    { id: "hirohito", img: "../ASSETS/Hirohito_Imagen.png", desc: "Emperador de Japón durante la guerra; su expansión militar en Asia llevó al ataque contra Pearl Harbor." },
    { id: "rommel", img: "../ASSETS/Rommel_Imagen.png", desc: "General alemán conocido como el Zorro del Desierto; fue estratega clave en las campañas de África." },
    { id: "stalin", img: "../ASSETS/Stalin_Imagen.png", desc: "Líder de la URSS durante la Segunda Guerra Mundial; comandó el Ejército Rojo para frenar el avance alemán en el frente oriental." }
];

function iniciarNivel3() {
    mostrarPantalla('pantalla-nivel3');

    const contPersonajes = document.getElementById('personajes');
    const contDesc = document.getElementById('descripciones');

    contPersonajes.innerHTML = '';
    contDesc.innerHTML = '';

    let descripciones = [...PERSONAJES_NIVEL3].sort(() => Math.random() - 0.5);

    // 🔹 PERSONAJES (ARRIBA)
    PERSONAJES_NIVEL3.forEach(p => {
        const div = document.createElement('div');
        div.className = 'personaje';

        div.innerHTML = `
            <img src="${p.img}">
            <div class="drop-zone" data-id="${p.id}"></div>
        `;

        const zona = div.querySelector('.drop-zone');

        zona.addEventListener('dragover', e => e.preventDefault());

        zona.addEventListener('drop', e => {
            e.preventDefault();
            const data = e.dataTransfer.getData("id");

            if (data === zona.dataset.id) {
                const elemento = document.querySelector(`[data-desc='${data}']`);
                zona.appendChild(elemento);
                elemento.draggable = false;

                verificarNivel3();
            } else {
                alert("❌ Incorrecto");
            }
        });

        contPersonajes.appendChild(div);
    });

    // 🔹 DESCRIPCIONES (ABAJO)
    descripciones.forEach(p => {
        const div = document.createElement('div');
        div.className = 'descripcion';
        div.innerText = p.desc;
        div.draggable = true;
        div.dataset.desc = p.id;

        div.addEventListener('dragstart', e => {
            e.dataTransfer.setData("id", p.id);
        });

        contDesc.appendChild(div);
    });
}


// 🔹 VERIFICAR SI GANÓ
function verificarNivel3() {
    const zonas = document.querySelectorAll('.drop-zone');
    let correctas = 0;

    zonas.forEach(z => {
        if (z.children.length > 0) {
            correctas++;
        }
    });

    if (correctas === PERSONAJES_NIVEL3.length) {
        mostrarModalResultado(true, 'nivel3');
    }
}

// ==========================================
// MODAL GLOBAL (NIVEL 1, 2 Y 3)
// ==========================================

function mostrarModalResultado(esVictoria, origen) {
    const modal = document.getElementById('result-modal');
    const titulo = document.getElementById('result-titulo');
    const texto = document.getElementById('result-texto');
    const botonesDiv = document.getElementById('result-buttons');

    if (!modal) return;

    modal.classList.remove('oculto');
    botonesDiv.innerHTML = '';

    if (esVictoria) {
        titulo.innerText = '¡Felicidades! 🎉';

        // 🔹 NIVEL 1
        if (origen === 'nivel1') {
            texto.innerText = 'Completaste el rompecabezas correctamente.';

            const btn = document.createElement('button');
            btn.className = 'btn-modal btn-continuar';
            btn.innerText = 'Ir al Nivel 2';
            btn.onclick = () => {
                modal.classList.add('oculto');
                iniciarSopaDeLetras();
            };

            botonesDiv.appendChild(btn);
        }

        // 🔹 NIVEL 2
        else if (origen === 'nivel2') {
            texto.innerText = 'Completaste la sopa de letras correctamente.';

            const btn = document.createElement('button');
            btn.className = 'btn-modal btn-continuar';
            btn.innerText = 'Continuar al Nivel 3';
            btn.onclick = () => {
                modal.classList.add('oculto');
                iniciarNivel3();
            };

            botonesDiv.appendChild(btn);
        }

        // 🔹 NIVEL 3
        else if (origen === 'nivel3') {
            texto.innerText = 'Relacionaste correctamente todos los personajes.';

            const btn = document.createElement('button');
            btn.className = 'btn-modal btn-continuar';
            btn.innerText = 'Continuar al Nivel 4';
            btn.onclick = () => {
                modal.classList.add('oculto');
                iniciarNivel4();
            };

            botonesDiv.appendChild(btn);
        }

        // MODIFICACIÓN EN mostrarModalResultado (busca la parte del nivel 3)
else if (origen === 'nivel3') {
    texto.innerText = 'Relacionaste correctamente todos los personajes.';
    const btn = document.createElement('button');
    btn.className = 'btn-modal btn-continuar';
    btn.innerText = 'Continuar al Nivel 4';
    btn.onclick = () => {
        modal.classList.add('oculto');
        iniciarNivel4(); 
    };
    botonesDiv.appendChild(btn);
}
// NUEVO CASO PARA NIVEL 4
else if (origen === 'nivel4') {
    texto.innerText = '¡Increíble! Has ordenado los sucesos de la guerra correctamente.';
    const btn = document.createElement('button');
    btn.className = 'btn-modal btn-continuar';
    btn.innerText = 'Continuar al Nivel 5';
    btn.onclick = () => {
        modal.classList.add('oculto');
        mostrarPantalla('pantalla-niveles'); // O iniciarNivel5()
    };
    botonesDiv.appendChild(btn);
    }
    }
}
// ==========================================
// LÓGICA DEL NIVEL 4
// ==========================================
const DATOS_CRONOLOGIA = [
    { id: 1, nombre: "Tratado de Versalles", desc: "Firmado en 1919, puso fin a la I Guerra Mundial pero sus duras condiciones hacia Alemania alimentaron el deseo de revancha nazi." },
    { id: 2, nombre: "Invasión de Polonia", desc: "El 1 de septiembre de 1939, Alemania lanza su ofensiva relámpago, obligando a Francia y Gran Bretaña a declarar la guerra." },
    { id: 3, nombre: "Día D", desc: "6 de junio de 1944. Los aliados desembarcan en las playas de Normandía, abriendo el camino definitivo hacia la liberación de Europa." },
    { id: 4, nombre: "Rendición de Alemania", desc: "Mayo de 1945. Tras la toma de Berlín por los soviéticos, el Tercer Reich se rinde incondicionalmente terminando la guerra en Europa." }
];

let itemArrastrado = null;

function iniciarNivel4() {
    mostrarPantalla('pantalla-nivel4');
    const colIzq = document.getElementById('col-izq-cronologia');
    const colInfo = document.getElementById('col-info-eventos');
    const colDer = document.getElementById('col-der-eventos');

    colIzq.innerHTML = ''; colInfo.innerHTML = ''; colDer.innerHTML = '';

    // Crear estructura
    DATOS_CRONOLOGIA.forEach(dato => {
        // Columna números
        const fila = document.createElement('div');
        fila.className = 'fila-cronologia';
        fila.innerHTML = `<span>${dato.id}.</span><div class="drop-box-cronologia" data-id="${dato.id}"></div>`;
        colIzq.appendChild(fila);

        // Columna info (oculta)
        const info = document.createElement('div');
        info.className = 'info-evento-card invisible';
        info.id = `info-${dato.id}`;
        info.innerHTML = `<strong>${dato.nombre}</strong><p>${dato.desc}</p>`;
        colInfo.appendChild(info);
    });

    // Columna eventos (desordenados)
    [...DATOS_CRONOLOGIA].sort(() => Math.random() - 0.5).forEach(dato => {
        const div = document.createElement('div');
        div.className = 'drag-evento';
        div.innerText = dato.nombre;
        div.draggable = true;
        div.dataset.id = dato.id;

        div.ondragstart = () => { itemArrastrado = div; };
        colDer.appendChild(div);
    });

    // Configurar zonas de soltar
    document.querySelectorAll('.drop-box-cronologia').forEach(box => {
        box.ondragover = e => e.preventDefault();
        box.ondrop = () => {
            if (box.dataset.id === itemArrastrado.dataset.id) {
                box.appendChild(itemArrastrado);
                itemArrastrado.draggable = false;
                document.getElementById(`info-${box.dataset.id}`).classList.remove('invisible');
                verificarNivel4();
            } else {
                alert("❌ Ese no es el orden cronológico correcto.");
            }
        };
    });
}

function verificarNivel4() {
    const aciertos = document.querySelectorAll('.drop-box-cronologia .drag-evento').length;
    if (aciertos === 4) {
        setTimeout(() => mostrarModalResultado(true, 'nivel4'), 800);
    }
}

/* --------------------------NIVEL 5--------------------
-------------------------------------------------------*/

let canvas = null;
let ctx = null;
let numJugadores = 10;
let anguloActual = 0;
let girando = false;
let animationId = null;
let velocidad = 0;

function iniciarNivel5() {
    mostrarPantalla('pantalla-nivel5');
    canvas = document.getElementById('canvas-ruleta');
    ctx = canvas.getContext('2d');
    crearRuleta(); // Dibujar ruleta inicial
}

function crearRuleta() {
    // 1. Obtenemos el número que escribiste en el cuadro
    const input = document.getElementById('input-jugadores');
    const valor = parseInt(input.value);

    // 2. Validamos que sea un número real
    if (isNaN(valor) || valor < 2) {
        alert("Por favor, ingresa un número de jugadores (mínimo 2)");
        return;
    }

    // 3. Actualizamos la variable global y reiniciamos el ángulo
    numJugadores = valor;
    anguloActual = 0;

    // 4. Dibujamos la nueva ruleta
    dibujarRuleta();
    
    console.log("Ruleta creada para " + numJugadores + " jugadores.");
}

function dibujarRuleta() {
    const centro = canvas.width / 2;
    const radio = canvas.width / 2;
    const slice = (Math.PI * 2) / numJugadores;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < numJugadores; i++) {
        const anguloInicio = anguloActual + i * slice;
        const anguloFin = anguloInicio + slice;

        // Color alternado
        ctx.fillStyle = `hsl(${(i * 360) / numJugadores}, 70%, 50%)`;
        
        ctx.beginPath();
        ctx.moveTo(centro, centro);
        ctx.arc(centro, centro, radio, anguloInicio, anguloFin);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dibujar números
        ctx.save();
        ctx.translate(centro, centro);
        ctx.rotate(anguloInicio + slice / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "white";
        ctx.font = "bold 20px Arial";
        ctx.fillText(i + 1, radio - 30, 10);
        ctx.restore();
    }
}

// Lógica del botón dinámico
function controlarRuleta() {
    const btn = document.getElementById('btn-girar');

    if (!girando) {
        // Empezar a girar
        girando = true;
        btn.innerText = "Parar";
        btn.style.backgroundColor = "#e74c3c"; // Rojo al girar
        velocidad = 0.2 + Math.random() * 0.2; // Velocidad aleatoria
        animarRuleta();
    } else {
        // Frenar
        girando = false;
        btn.innerText = "Girar";
        btn.style.backgroundColor = "#f1c40f"; // Amarillo al parar
        cancelAnimationFrame(animationId);
    }
}

function animarRuleta() {
    if (girando) {
        anguloActual += velocidad;
        dibujarRuleta();
        animationId = requestAnimationFrame(animarRuleta);
    }
}