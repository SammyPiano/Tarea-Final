let facturas = JSON.parse(localStorage.getItem("facturas")) || [];
let contador = localStorage.getItem("contadorFactura") || 1;

// 👉 NUEVO: controla si estamos editando
let editandoIndex = null;

function agregarFila(){
    const tbody = document.getElementById("tablaArticulos");

    const fila = document.createElement("tr");

    fila.innerHTML = `
        <td><input></td>
        <td><input></td>
        <td><input type="number" min="0" step="0.01" oninput="calcularTotal()"></td>
        <td><input type="number" min="0" oninput="calcularTotal()"></td>
        <td class="subtotal">0.00</td>
        <td><button class="delete" onclick="eliminarFila(this)">X</button></td>
    `;

    tbody.appendChild(fila);
}

function eliminarFila(btn){
    btn.parentElement.parentElement.remove();
    calcularTotal();
}

function calcularTotal(){
    let total = 0;

    document.querySelectorAll("#tablaArticulos tr").forEach(fila=>{
        const precio = parseFloat(fila.children[2].children[0].value) || 0;
        const cantidad = parseFloat(fila.children[3].children[0].value) || 0;

        const subtotal = precio * cantidad;
        fila.querySelector(".subtotal").textContent = subtotal.toFixed(2);

        total += subtotal;
    });

    document.getElementById("total").textContent = total.toFixed(2);
}

function guardarFactura(){

    const cliente = document.getElementById("cliente").value;
    const fecha = document.getElementById("fecha").value;
    const filas = document.querySelectorAll("#tablaArticulos tr");

    if(!cliente || !fecha){
        alert("Cliente y fecha son obligatorios");
        return;
    }

    if(filas.length === 0){
        alert("Debe agregar al menos un artículo");
        return;
    }

    let articulos = [];

    for(let fila of filas){

        const codigo = fila.children[0].children[0].value;
        const nombre = fila.children[1].children[0].value;
        const precio = parseFloat(fila.children[2].children[0].value);
        const cantidad = parseFloat(fila.children[3].children[0].value);

        if(!precio || precio <= 0 || !cantidad || cantidad <= 0){
            alert("Precio y cantidad deben ser mayores a 0");
            return;
        }

        articulos.push({
            codigo,
            nombre,
            precio,
            cantidad,
            subtotal: precio*cantidad
        });
    }

    const total = articulos.reduce((acc,a)=>acc+a.subtotal,0);

    // 👉 SI ESTAMOS EDITANDO
    if(editandoIndex !== null){

        facturas[editandoIndex] = {
            ...facturas[editandoIndex],
            cliente,
            fecha,
            articulos,
            total
        };

        alert("Factura actualizada ✅");

        editandoIndex = null;

    }else{

        const numeroFactura = `F-${String(contador).padStart(4,"0")}`;
        contador++;

        const factura = {
            numeroFactura,
            cliente,
            fecha,
            articulos,
            total
        };

        facturas.push(factura);

        localStorage.setItem("contadorFactura", contador);

        alert("Factura guardada!");
    }

    localStorage.setItem("facturas", JSON.stringify(facturas));

    limpiarFormulario();
    cargarHistorial();
}

function cargarHistorial(){

    const lista = document.getElementById("historial");
    lista.innerHTML = "";

    facturas.forEach((factura, index)=>{

        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${factura.numeroFactura}</strong> | 
            ${factura.cliente} | 
            ${factura.fecha} | 
            $${factura.total.toFixed(2)}

            <button onclick="verFactura(${index})">Ver</button>
            <button onclick="editarFactura(${index})">Editar</button>
        `;

        lista.appendChild(li);
    });
}

function verFactura(index){

    editarFactura(index);
    window.print();
}

// 👉 NUEVA FUNCION EDITAR
function editarFactura(index){

    const factura = facturas[index];
    editandoIndex = index;

    document.getElementById("cliente").value = factura.cliente;
    document.getElementById("fecha").value = factura.fecha;

    const tbody = document.getElementById("tablaArticulos");
    tbody.innerHTML = "";

    factura.articulos.forEach(a=>{
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td><input value="${a.codigo}"></td>
            <td><input value="${a.nombre}"></td>
            <td><input type="number" value="${a.precio}" oninput="calcularTotal()"></td>
            <td><input type="number" value="${a.cantidad}" oninput="calcularTotal()"></td>
            <td class="subtotal">${a.subtotal.toFixed(2)}</td>
            <td><button class="delete" onclick="eliminarFila(this)">X</button></td>
        `;

        tbody.appendChild(fila);
    });

    calcularTotal();

    window.scrollTo({top:0,behavior:"smooth"});
}

// 👉 CANCELAR FACTURA
function limpiarFormulario(){

    document.getElementById("cliente").value = "";
    document.getElementById("fecha").value = "";
    document.getElementById("tablaArticulos").innerHTML = "";
    document.getElementById("total").textContent = "0.00";

    editandoIndex = null;
}

cargarHistorial();