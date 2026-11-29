import { hashSync } from "bcrypt";
import { BCRYPT_SALT_ROUNDS } from "../../src/config/auth.js";
import * as rutjs from "rut.js";
import { faker } from "@faker-js/faker";

/**
 * 
 * @param {import("@prisma/client").PrismaClient} prisma 
 */
export async function runDevSeed(prisma,{ estadosAlerta, etiquetasValiosas, etiquetasNormales }) {
    console.log('Generando datos de prueba...');

    
    console.log('\t- Creando fotos');
    const nombreFotos = [
        "test0.jpg",
        "test1.jpg",
        "test2.jpg",
        "test3.jpg"
    ];
    const fotos = await Promise.all(
        nombreFotos.map((nombre) =>
        prisma.foto.create({
            data: {
                url: nombre
            }
        })
        )
    );

    console.log('\t- Creando campus');
    const datosCampus = [
        { nombre: 'Concepción', direccion: 'Avda. Collao 1202, Concepción' },
        { nombre: 'La Castilla', direccion: 'Avenida Brasil 1180, Chillán' },
        { nombre: 'Fernando May', direccion: 'Av. Andrés Bello 720, Chillán' }
    ];

    const campus = await Promise.all(
        datosCampus.map((campus) =>
            prisma.campus.create({
                data: campus
            })
        )
    );

    console.log('\t- Creando oficinas');
    const oficinas = [];
    for(let campu of campus){
        for(let i = 0;i<10;++i){
        oficinas.push(await prisma.oficina.create({
            data:{
            nombre: faker.book.title(),
            descripcion: faker.lorem.sentence(),
            idCampus: campu.id,
            fotos: {createMany: {data: faker.helpers.arrayElements(fotos,{min: 1, max: 3}).map((foto)=> ({idFoto: foto.id}))}}
            }
        }))
        }
    }

    console.log('\t- Creando objetos perdidos');
    const objetos = []
    for(let oficina of oficinas){
        for(let i = 0;i<10;++i){
        let valioso;
        let etiquetas;
        if(Math.random() < 0.5){
            valioso = true;
            etiquetas = faker.helpers.arrayElements(etiquetasValiosas,{min:1,max:3})
        } else {
            valioso = false
            etiquetas = faker.helpers.arrayElements(etiquetasNormales,{min:1,max:3})
        }
        objetos.push(await prisma.objetoPerdido.create({
            data: {
            idOficina: oficina.id,
            idEstado: 1,
            nombre: faker.lorem.sentence({min:1,max:4}),
            descripcion: faker.lorem.words({min:5,max:55}),
            valioso: valioso,
            etiquetas: {createMany: {data: etiquetas.map((etiqueta)=> ({idEtiqueta: etiqueta.id}))}},
            fotos: {createMany: {data: faker.helpers.arrayElements(fotos,{min: 1, max: 3}).map((foto)=> ({idFoto: foto.id}))}}
            }
        }))
        }
    }

    console.log('\t- Creando encargados');
    const datosEncargados = [{rut: "200000005",clave:"clave123456",idEstado: 1},{rut: "11111112K",clave:"clave123456",idEstado: 1},{rut: "218048900",clave:"123456",idEstado: 1},{rut: "217213711",clave:"123456",idEstado: 3}];
    const encargados = await Promise.all(
        datosEncargados.map((e) =>
        prisma.encargadoOficina.create({
            data: {
            rut: e.rut,
            correoContacto: faker.internet.email().toLowerCase(),
            nombre: faker.person.fullName(),
            clave: hashSync(e.clave,BCRYPT_SALT_ROUNDS),
            idOficina: faker.helpers.arrayElement(oficinas).id,
            idEstado: e.idEstado
            }
        })
        )
    );

    const estadoAlertaAbierto = estadosAlerta.find((estado) => estado.nombre === "Abierto");

    console.log('\t- Creando alertas de búsqueda abiertas');
    for(let i = 0;i<30;++i){
        const alerta = await prisma.alertaBusqueda.create({
        data: {
            idEstado: estadoAlertaAbierto.id,
            idCampus: faker.helpers.arrayElement(campus).id,
            nombre: faker.lorem.sentence({min:1,max:4}),
            descripcion: faker.lorem.paragraphs({min:2,max:15})
        }
        })
        const listaFotos = faker.helpers.arrayElements(fotos,{min:1,max:3});
        for(const foto of listaFotos) await prisma.fotoAlerta.create({
        data: {
            idAlerta: alerta.id,
            idFoto: foto.id
        }
        })
        const listaEtiquetas = faker.helpers.arrayElements(etiquetasValiosas,{min:1,max:3});
        for(const etiqueta of listaEtiquetas) await prisma.alertaTieneEtiqueta.create({
        data:{
            idEtiqueta: etiqueta.id,
            idAlerta: alerta.id
        }
        })
    }

    console.log('--- Seed de prueba completado :V ---');
}