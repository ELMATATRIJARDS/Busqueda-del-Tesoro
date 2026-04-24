let puntos = 0;
let nivel = 0;
let progreso = 0;

const sonidos = ["ma", "pa", "sa", "la"];
let sonidoObjetivo = sonidos[nivel];

const video = document.getElementById("camera");
const resultado = document.getElementById("resultado");

// 🎥 cámara
navigator.mediaDevices.getUserMedia({
  video: { facingMode: "environment" }
}).then(stream => video.srcObject = stream)
.catch(() => {
  resultado.innerText = "❌ Error cámara";
});

// 🔊 voz
function hablar(texto){
  const s = new SpeechSynthesisUtterance(texto);
  s.lang = "es-ES";
  speechSynthesis.speak(s);
}

// 🎯 inicio (MEJORADO)
function iniciarJuego(){
  document.getElementById("sonido").innerText = sonidoObjetivo;
  hablar("Busca algo que empiece con " + sonidoObjetivo);
}
iniciarJuego();

// 📦 cargar IA local
let modelo;
async function cargarModelo(){
  resultado.innerText = "Cargando IA...";
  modelo = await cocoSsd.load();
  resultado.innerText = "IA lista ✅";
}
cargarModelo();

// 📸 capturar (IA PRO)
async function capturar(){
  if(!modelo){
    resultado.innerText = "⏳ IA cargando...";
    return;
  }

  resultado.innerText = "Analizando...";

  const predicciones = await modelo.detect(video);

  if(predicciones.length === 0){
    resultado.innerText = "❌ No detectado";
    hablar("No veo ningún objeto");
    return;
  }

  const ignorar = ["person"];

  let candidatos = predicciones.filter(p => 
    p.score > 0.6 && !ignorar.includes(p.class)
  );

  if(candidatos.length === 0){
    resultado.innerText = "❌ Usa otro objeto";
    hablar("Intenta con otro objeto");
    return;
  }

  candidatos.sort((a,b) => b.score - a.score);
  let mejor = candidatos[0];

  let palabra = traducir(mejor.class);

  resultado.innerText = `Detectado: ${palabra} (${(mejor.score*100).toFixed(0)}%)`;

  verificarInteligente(palabra);
}

// 🌎 traducción ampliada
function traducir(p){
  const dic = {
    apple:"manzana",
    banana:"banana",
    bottle:"botella",
    cup:"taza",
    dog:"perro",
    cat:"gato",
    chair:"silla",
    table:"mesa",
    book:"libro",
    laptop:"laptop",
    "cell phone":"telefono",
    remote:"control",
    keyboard:"teclado"
  };

  return dic[p] || p;
}

// 🧠 verificación pedagógica PRO
function verificarInteligente(p){

  const dicSonidos = {
    ma: ["manzana", "mesa", "mano"],
    pa: ["pato", "pan", "papel"],
    sa: ["sapo", "silla"],
    la: ["lata", "lapiz", "libro"]
  };

  const lista = dicSonidos[sonidoObjetivo] || [];

  if(lista.includes(p) || p.startsWith(sonidoObjetivo)){
    puntos += 10;
    progreso += 25;

    resultado.innerText += ` ✅ (${sonidoObjetivo} - ...)`;

    // 🔥 refuerzo pedagógico
    hablar("Muy bien, " + p + " empieza con " + sonidoObjetivo);

    mostrarMedalla();

    if(progreso >= 100){
      nivel++;
      progreso = 0;

      if(nivel >= sonidos.length){
        nivel = 0;
      }

      sonidoObjetivo = sonidos[nivel];
      document.getElementById("sonido").innerText = sonidoObjetivo;

      hablar("Nuevo nivel. Ahora busca algo con " + sonidoObjetivo);
    }

  } else {
    resultado.innerText += ` ❌ (no empieza con ${sonidoObjetivo})`;

    // 🔥 feedback educativo
    hablar("Eso no empieza con " + sonidoObjetivo + ". Intenta otra vez");
  }

  document.getElementById("puntos").innerText = puntos;
  document.getElementById("barra").style.width = progreso + "%";
}

// 🏅 medalla animada
function mostrarMedalla(){
  const m = document.createElement("div");
  m.innerText = "🏅";
  m.style.position="fixed";
  m.style.top="50%";
  m.style.left="50%";
  m.style.transform = "translate(-50%, -50%) scale(1)";
  m.style.fontSize="60px";
  m.style.transition="0.5s";

  document.body.appendChild(m);

  setTimeout(()=>{
    m.style.transform = "translate(-50%, -50%) scale(1.5)";
  },100);

  setTimeout(()=>m.remove(),1000);
}