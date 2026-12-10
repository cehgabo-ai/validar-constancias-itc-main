let qrDataURL = null;
let versionGeneracion = 0;
let generandoConstancia = false;
const MENSAJE_VERIFICACION = 'Para generar o descargar la constancia deben coincidir el nombre, el curso y la fecha visible del PDF con el original del QR. Si alguno está pendiente o hay diferencias comprobadas, la descarga queda bloqueada.';
const URL_BASE = 'https://jorgeperrez754-arch.github.io/validar-constancias-itc/?folio=';

const FORMATOS = {
    'Ingeniería en Sistemas Computacionales': { jefe: 'ISMAEL AGUSTÍN SILVA DZIB', cargo: 'JEFE DEL DEPTO. DE SISTEMAS Y COMPUTACIÓN', departamento: 'Departamento de Sistemas y Computación' },
    'Ingeniería en Arquitectura': { jefe: 'GUSTAVO PÉREZ HERNÁNDEZ', cargo: 'JEFE DEL DEPTO. DE INGENIERÍAS', departamento: 'Departamento de Ingenierías' },
    'Ingeniería Civil': { jefe: 'GUSTAVO PÉREZ HERNÁNDEZ', cargo: 'JEFE DEL DEPTO. DE INGENIERÍAS', departamento: 'Departamento de Ingenierías' },
    'Ingeniería Electromecánica': { jefe: 'GUSTAVO PÉREZ HERNÁNDEZ', cargo: 'JEFE DEL DEPTO. DE INGENIERÍAS', departamento: 'Departamento de Ingenierías' },
    'Ingeniería Mecatrónica': { jefe: 'GUSTAVO PÉREZ HERNÁNDEZ', cargo: 'JEFE DEL DEPTO. DE INGENIERÍAS', departamento: 'Departamento de Ingenierías' },
    'Ingeniería Ferroviaria': { jefe: 'GUSTAVO PÉREZ HERNÁNDEZ', cargo: 'JEFE DEL DEPTO. DE INGENIERÍAS', departamento: 'Departamento de Ingenierías' },
    'Contador Público': { jefe: 'JOSÉ ROMÁN BRACAMONTE PACHECO', cargo: 'JEFE DEL DEPTO. ECONÓMICO ADMINISTRATIVAS', departamento: 'Departamento de Ciencias Económico-Administrativas' },
    'Ingeniería en Gestión Empresarial': { jefe: 'JOSÉ ROMÁN BRACAMONTE PACHECO', cargo: 'JEFE DEL DEPTO. ECONÓMICO ADMINISTRATIVAS', departamento: 'Departamento de Ciencias Económico-Administrativas' },
    'Ingeniería en Administración': { jefe: 'JOSÉ ROMÁN BRACAMONTE PACHECO', cargo: 'JEFE DEL DEPTO. ECONÓMICO ADMINISTRATIVAS', departamento: 'Departamento de Ciencias Económico-Administrativas' },
    'Turismo': { jefe: 'JOSÉ ROMÁN BRACAMONTE PACHECO', cargo: 'JEFE DEL DEPTO. ECONÓMICO ADMINISTRATIVAS', departamento: 'Departamento de Ciencias Económico-Administrativas' },
    'Licenciatura en Administración': { jefe: 'JOSÉ ROMÁN BRACAMONTE PACHECO', cargo: 'JEFE DEL DEPTO. ECONÓMICO ADMINISTRATIVAS', departamento: 'Departamento de Ciencias Económico-Administrativas' }
};

// Función auxiliar para poner solo la primera letra en mayúscula (para el cuerpo del texto)
function capitalizarNombre(texto) {
    return texto.toLowerCase().replace(/(?:^|\s)\S/g, function(a) { return a.toUpperCase(); });
}

document.getElementById('fecha').valueAsDate = new Date();

function evidenciaCoincide() {
    if (window.RevisionInicio?.disponible?.() === false) return false;
    try { 
        const resumen = window.RevisionEvidencia?.resumen();
        return resumen?.permiteDescarga === true; 
    } catch { 
        return false; 
    }
}

function actualizarAccionesConstancia() {
    const verificada = evidenciaCoincide();
    document.getElementById('btnGenerar').disabled = !verificada || generandoConstancia;
    document.getElementById('btnPDF').disabled = !verificada || !qrDataURL || generandoConstancia;
    document.getElementById('btnGuardarQR').disabled = !verificada || !qrDataURL || generandoConstancia;
    const detalle = document.getElementById('estadoDescarga');
    
    if (detalle) {
        if (!verificada) {
            detalle.textContent = 'Descarga bloqueada: sube el PDF y asegúrate de que se lea correctamente.';
        } else if (generandoConstancia) {
            detalle.textContent = 'Generando la constancia institucional…';
        } else if (qrDataURL) {
            detalle.textContent = 'Lectura correcta. Puedes descargar la constancia y el QR.';
        } else {
            detalle.textContent = 'Lectura correcta. Ya puedes generar la constancia.';
        }
    }
}

function invalidarConstancia() {
    versionGeneracion++;
    qrDataURL = null;
    document.getElementById('qrArea').textContent = 'El QR institucional aparecerá aquí';
    document.getElementById('status').textContent = '';
    actualizarAccionesConstancia();
}
document.addEventListener('evidencia-invalidada', invalidarConstancia);
document.addEventListener('revision-evidencia-actualizada', () => {
    if (!evidenciaCoincide()) invalidarConstancia();
    else actualizarAccionesConstancia();
});
['nombre', 'noControl', 'carrera', 'curso', 'plataforma', 'fecha', 'archivoPDF'].forEach(id => {
    document.getElementById(id).addEventListener('input', invalidarConstancia);
    document.getElementById(id).addEventListener('change', invalidarConstancia);
});
actualizarAccionesConstancia();

function generarFolio() {
    invalidarConstancia();
    const año = new Date().getFullYear();
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo = '';
    for (let i = 0; i < 8; i++) codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    const folio = `ITC-${año}-${codigo}`;
    document.getElementById('folio').value = folio;
    document.getElementById('urlPreview').textContent = 'URL de validación: ' + URL_BASE + folio;
}

function actualizarInfoFormato() {
    const carrera = document.getElementById('carrera').value;
    const info = document.getElementById('infoFormato');
    if (!carrera || !FORMATOS[carrera]) { info.innerHTML = 'ℹ️ Selecciona una carrera para ver quién firma la constancia.'; return; }
    const f = FORMATOS[carrera];
    info.innerHTML = `<strong>Va firmado por:</strong> ${capitalizarNombre(f.jefe)}<br><strong>Cargo:</strong> ${f.cargo}<br><strong>Firma subdirector:</strong> Diego Ramón Briceño Domínguez`;
}

async function generarTodo() {
    if (generandoConstancia) return;
    try {
        const nombre = document.getElementById('nombre').value.trim();
        const noControl = document.getElementById('noControl').value.trim();
        const carrera = document.getElementById('carrera').value;
        const curso = document.getElementById('curso').value;
        const plataforma = document.getElementById('plataforma').value;
        const fecha = document.getElementById('fecha').value;
        const folio = document.getElementById('folio').value.trim();
        
        const archivoInput = document.getElementById('archivoPDF');
        if (archivoInput.files.length === 0) return alert('⚠️ Sube el certificado en PDF.');
        if (!nombre || !noControl || !carrera || !curso || !fecha || !folio) return alert('Llena todos los campos.');
        if (!evidenciaCoincide()) return alert(MENSAJE_VERIFICACION);
        
        generandoConstancia = true;
        actualizarAccionesConstancia();
        const version = versionGeneracion;

        const url = URL_BASE + folio;
        const tempDiv = document.createElement('div');
        new QRCode(tempDiv, { text: url, width: 260, height: 260, correctLevel: QRCode.CorrectLevel.H });
        await new Promise(r => setTimeout(r, 300));
        const qrCanvasTemp = tempDiv.querySelector('canvas');

        const canvasFinal = document.createElement('canvas');
        canvasFinal.width = 280; canvasFinal.height = 280;
        const ctx = canvasFinal.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 280, 280);
        ctx.drawImage(qrCanvasTemp, 10, 10, 260, 260);

        const logoImg = new Image();
        logoImg.src = 'logo.png';
        await new Promise(r => { logoImg.onload = r; logoImg.onerror = r; });
        if (logoImg.complete && logoImg.naturalWidth > 0) {
            const logoSize = 60, logoX = (280 - logoSize) / 2, logoY = (280 - logoSize) / 2;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(logoX - 4, logoY - 4, logoSize + 8, logoSize + 8);
            ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
        }

        if (version !== versionGeneracion || !evidenciaCoincide()) return;
        const qrArea = document.getElementById('qrArea');
        qrArea.innerHTML = '';
        qrArea.appendChild(canvasFinal);
        qrDataURL = canvasFinal.toDataURL('image/png');

        document.getElementById('status').textContent = '✅ Constancia generada. Lista para descargar.';
        
        let historial = JSON.parse(localStorage.getItem('historial_itc') || '[]');
        historial.push({ folio, nombre, noControl, carrera, curso, plataforma, fecha, evidencia: archivoInput.files[0].name });
        localStorage.setItem('historial_itc', JSON.stringify(historial));

    } catch (error) {
        alert("Error: " + error.message);
    } finally {
        generandoConstancia = false;
        actualizarAccionesConstancia();
    }
}

function descargarHistorial() {
    const PASSWORD_ADMIN = 'ITCancun2026';
    const intento = prompt('🔒 Área restringida. Ingresa la contraseña de administrador:');
    if (intento !== PASSWORD_ADMIN) {
        if (intento !== null) alert('❌ Contraseña incorrecta. Acceso denegado.');
        return;
    }
    let historial = JSON.parse(localStorage.getItem('historial_itc') || '[]');
    if (historial.length === 0) return alert('No hay registros aún.');
    
    const celda = value => '"' + String(value ?? '').replace(/^[\s]*[=+@-]/, "'$&").replace(/"/g, '""') + '"';
    let csv = 'Folio,Fecha,Nombre,No.Control,Carrera,Curso,Plataforma,Evidencia\n';
    historial.forEach(h => { csv += [h.folio,h.fecha,h.nombre,h.noControl,h.carrera,h.curso,h.plataforma,h.evidencia].map(celda).join(',') + '\n'; });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'historial_constancias.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function guardarQR() {
    if (!evidenciaCoincide()) return alert(MENSAJE_VERIFICACION);
    if (!qrDataURL) return alert("Primero genera la constancia.");
    const link = document.createElement('a');
    link.href = qrDataURL;
    link.download = `QR-${document.getElementById('folio').value}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function generarPDF() {
    if (!evidenciaCoincide()) return alert(MENSAJE_VERIFICACION);
    if (!qrDataURL) return alert("Primero debes hacer clic en 'GENERAR CONSTANCIA'.");

    const escaparHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const folio = escaparHTML(document.getElementById('folio').value || 'sin-folio');
    const nombre = escaparHTML(document.getElementById('nombre').value);
    const noControl = escaparHTML(document.getElementById('noControl').value);
    const carrera = escaparHTML(document.getElementById('carrera').value);
    const curso = escaparHTML(document.getElementById('curso').value);
    const plataforma = escaparHTML(document.getElementById('plataforma').value);
    const fecha = document.getElementById('fecha').value;
    
    const f = FORMATOS[document.getElementById('carrera').value];
    
    // Variables para el texto del cuerpo (Primera letra mayúscula)
    const nombreJefe = capitalizarNombre(f.jefe);
    const nombreDestinatario = capitalizarNombre('LUIS AARÓN CHULIM BACAB');

    // Variables para las firmas (FORZADAS A MAYÚSCULAS)
    const firmaJefe = f.jefe.toUpperCase();
    const firmaSubdirector = 'DIEGO RAMÓN BRICEÑO DOMÍNGUEZ'.toUpperCase();

    const [y, m, d] = fecha.split('-');
    const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    const mesTexto = meses[parseInt(m) - 1];

    const ventana = window.open('', '_blank');
    if (!ventana) return alert('Permite abrir una pestaña para descargar la constancia.');
    ventana.opener = null;
    
    // DISEÑO DEL PDF
    ventana.document.write(`
        <html>
        <head>
            <title>Constancia-${folio}</title>
            <style>
                @page { margin: 0; size: letter; }
                body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; }
                
                .carta { 
                    width: 216mm; 
                    height: 279mm; 
                    padding: 15mm 20mm; 
                    box-sizing: border-box; 
                    font-family: 'Times New Roman', Times, serif; 
                    color: #000; 
                    font-size: 12pt; 
                    line-height: 1.4; 
                    display: flex;
                    flex-direction: column;
                    position: relative;
                }

                .header-img { width: 100%; margin-bottom: 15px; }
                .footer-img { width: 100%; margin-top: auto; position: absolute; bottom: 10mm; left: 0; }
                
                .contenido { flex-grow: 1; }
                
                .institucion { text-align: center; font-weight: bold; margin-bottom: 25px; line-height: 1.2; }
                .titulo { text-align: center; font-weight: bold; margin: 20px 0 30px 0; }
                
                .destinatario { font-weight: bold; margin-bottom: 20px; line-height: 1.3; text-transform: uppercase; }
                .cuerpo { text-align: justify; margin-bottom: 15px; }
                
                .firmas { margin-top: 45px; display: flex; justify-content: space-between; padding: 0 10px; }
                .firma { text-align: center; width: 45%; }
                .firma-linea { border-top: 1px solid #000; padding-top: 5px; font-size: 11pt; font-weight: bold; line-height: 1.2; margin-top: 60px; }
                .firma-titulo { font-size: 12pt; font-weight: bold; margin-bottom: 70px; }
                
                .seccion-inferior {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-end;
                    margin-top: 20px;
                }
                
                .c-c-p { font-size: 11pt; }
                
                .qr-box { text-align: center; }
                .qr-box img { width: 80px; height: 80px; }
                .qr-text { font-size: 8pt; margin-top: 5px; line-height: 1.2; }
            </style>
        </head>
        <body>
            <div class="carta">
                <img src="encabezado.png" class="header-img">
                
                <div class="contenido">
                    <div class="institucion">
                        Instituto Tecnológico de Cancún<br>
                        Subdirección Académica<br>
                        ${f.departamento}
                    </div>
                    
                    <div class="titulo">
                        Constancia de Acreditación de Actividad Complementaria
                    </div>

                    <div class="destinatario">
                        ${nombreDestinatario}<br>
                        JEFE DEL DEPARTAMENTO DE SERVICIOS ESCOLARES<br>
                        PRESENTE
                    </div>

                    <!-- CUERPO: Nombre con primera letra mayúscula -->
                    <div class="cuerpo">
                        El que suscribe <strong>${nombreJefe}</strong>, por este medio se permite hacer de su conocimiento que el (la) alumno (a) <strong>${nombre}</strong> con número de control <strong>${noControl}</strong> de la carrera de <strong>${carrera}</strong> ha ACREDITADO la Actividad Complementaria en los Eventos Académicos relacionado con la carrera Impartido por la Plataforma de Cursos ${plataforma}, <strong>${curso}</strong> con un nivel de desempeño EXCELENTE durante el periodo escolar agosto-diciembre ${y} con un valor de 1 crédito.
                    </div>

                    <div class="cuerpo">
                        Se extiende la presente en la ciudad de Cancún, Quintana Roo a los ${parseInt(d)} días del mes de ${mesTexto} del ${y}.
                    </div>

                    <!-- FIRMAS: Usando las variables forzadas a mayúsculas -->
                    <div class="firmas">
                        <div class="firma">
                            <div class="firma-titulo">ATENTAMENTE</div>
                            <div class="firma-linea">${firmaJefe}<br>${f.cargo.toUpperCase()}</div>
                        </div>
                        <div class="firma">
                            <div class="firma-titulo">Vo. Bo.</div>
                            <div class="firma-linea">${firmaSubdirector}<br>SUBDIRECTOR ACADÉMICO</div>
                        </div>
                    </div>
                    
                    <div class="seccion-inferior">
                        <div class="c-c-p">
                            C. c. p. Minutario<br>
                            DRBD/JRBP/etg*
                        </div>
                        <div class="qr-box">
                            <img src="${qrDataURL}">
                            <div class="qr-text">Folio: <strong>${folio}</strong><br>Valida en: itcancun.edu.mx/validar</div>
                        </div>
                    </div>
                </div>

                <img src="pie_pagina.png" class="footer-img">
            </div>
        </body>
        </html>
    `);

    ventana.document.close();
    
    ventana.onload = function() {
        setTimeout(() => {
            ventana.focus();
            ventana.print();
        }, 1000);
    };
}
