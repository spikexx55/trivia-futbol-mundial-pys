let jugadores = [];
let turno = 0;
let preguntaActual = null;
let usadas = [];

async function cargarPreguntas() {
    const r = await fetch('preguntas_mundiales.json');
    return await r.json();
}

let preguntas = [];

cargarPreguntas().then(data => {
    preguntas = data;
});

function addPlayer() {

    const nombre = document
        .getElementById('playerName')
        .value
        .trim();

    if (!nombre) return;

    jugadores.push({
        nombre: nombre,
        puntos: 0
    });

    document.getElementById('playerName').value = '';

    renderTabla();
}

function renderTabla() {

    const tbody =
        document.querySelector('#scoreTable tbody');

    tbody.innerHTML = '';

    jugadores.forEach((jugador, index) => {

        const activa =
            index === turno
                ? 'active-player'
                : '';

        tbody.innerHTML += `
            <tr class="${activa}">
                <td>${jugador.nombre}</td>
                <td>${jugador.puntos}</td>
            </tr>
        `;
    });
}

function nuevaPregunta() {

    if (jugadores.length === 0) return;

    if (preguntas.length === 0) return;

    if (usadas.length === preguntas.length) {
        usadas = [];
    }

    let idx;

    do {

        idx = Math.floor(
            Math.random() * preguntas.length
        );

    } while (usadas.includes(idx));

    usadas.push(idx);

    preguntaActual = preguntas[idx];

    let opciones = [
        {
            texto: preguntaActual.correcta,
            tipo: 'correcta'
        },
        {
            texto: preguntaActual.incorrecta1,
            tipo: 'incorrecta'
        },
        {
            texto: preguntaActual.incorrecta2,
            tipo: 'incorrecta'
        },
        {
            texto: preguntaActual.muyIncorrecta,
            tipo: 'muyIncorrecta'
        }
    ];

    opciones.sort(() => Math.random() - 0.5);

    let html = `
        <h2>${preguntaActual.pregunta}</h2>
    `;

    opciones.forEach(op => {

      html += `
          <button
              class="option"
              data-tipo="${op.tipo}"
              onclick="responder(this,'${op.tipo}')"
          >
              ${op.texto}
          </button>
      `;
    });

    document.getElementById('questionArea').innerHTML = html;
}

function responder(boton, tipo) {

    const botones =
        document.querySelectorAll('.option');

    botones.forEach(btn => {

        btn.disabled = true;

        const tipoBoton =
            btn.dataset.tipo;

        if (tipoBoton === 'correcta') {

            btn.classList.add('correct-answer');

        } else {

            btn.classList.add('wrong-answer');
        }
    });

    boton.classList.add('selected-answer');

    const jugador = jugadores[turno];

    let mensaje = '';

    if (tipo === 'correcta') {

        jugador.puntos += 1;

        mensaje =
            `✅ ${jugador.nombre} acertó (+1)`;

    } else if (tipo === 'muyIncorrecta') {

        jugador.puntos -= 1;

        mensaje =
            `💀 ${jugador.nombre} perdió 1 punto`;

    } else {

        mensaje =
            `❌ ${jugador.nombre} falló`;
    }

    const history =
        document.getElementById('history');

    history.innerHTML =
        `<div>${mensaje}</div>` +
        history.innerHTML;

    turno = (turno + 1) % jugadores.length;

    renderTabla();
}