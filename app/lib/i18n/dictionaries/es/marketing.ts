import { APP_NAME } from "@/app/lib/brand";

export const marketing = {
  meta: {
    title: "Guarda tus boletas. Entiende tus gastos.",
    description:
      "Ordena tus boletas, revisa tus compras y entiende los gastos de todos los días.",
  },
  nav: {
    label: "Cuenta",
  },
  actions: {
    createAccount: "Crear cuenta",
    signIn: "Iniciar sesión",
    openApp: "Abrir la aplicación",
  },
  hero: {
    title: "Guarda tus boletas. Entiende tus gastos.",
    description:
      "Guarda la foto de una boleta, conserva el detalle de la compra y revisa en qué se va tu dinero.",
  },
  overview: {
    title: "Tus boletas, en un solo lugar",
    description: `${APP_NAME} te ayuda a seguir los gastos de todos los días. Guarda la boleta del supermercado, de la farmacia o de la bencina, y después revisa qué compraste y cuánto gastaste.`,
    points: {
      organize: {
        title: "Ordena tus boletas",
        description:
          "Cada compra queda con su local, su fecha y su total, en lugar de perderse entre papeles.",
      },
      habits: {
        title: "Entiende tus hábitos",
        description:
          "Cuando las boletas están guardadas, es más fácil ver cómo se repiten tus gastos.",
      },
      everyday: {
        title: "Sigue los gastos cotidianos",
        description:
          "Revisa las compras a medida que llegan y mantén claro en qué usas tu dinero.",
      },
    },
  },
  howItWorks: {
    title: "Cómo funciona",
    description: "Tres pasos para pasar de una boleta en papel a una vista clara de tus gastos.",
    steps: {
      capture: {
        title: "Sube o fotografía una boleta",
        description: "Agrega una foto o un archivo desde el teléfono o el computador.",
      },
      organize: {
        title: "Deja que la aplicación extraiga y ordene la información",
        description:
          "El local, la fecha, los artículos y los totales quedan listos para que los revises.",
      },
      review: {
        title: "Revisa tus compras y entiende tus gastos",
        description: "Consulta el historial y mira cómo se acumulan los gastos.",
      },
    },
  },
  features: {
    title: "Qué puedes hacer",
    description: `Estas funciones ya forman parte de ${APP_NAME}.`,
    items: {
      scanning: {
        title: "Lectura de boletas con IA",
        description: "Con una foto o un archivo, la aplicación lee la boleta.",
      },
      extraction: {
        title: "Extracción automática de información",
        description: "Local, fecha, artículos y totales se completan para que los revises.",
      },
      categories: {
        title: "Categorización de gastos",
        description: "Agrupa las compras para que los gastos parecidos queden juntos.",
      },
      history: {
        title: "Historial de boletas",
        description: "Encuentra boletas anteriores y ábrelas cuando las necesites.",
      },
      analytics: {
        title: "Análisis de gastos",
        description: "Mira los totales por día y por categoría.",
      },
      mobile: {
        title: "Experiencia pensada para el teléfono",
        description: "Sube y revisa boletas desde el teléfono, la tablet o el computador.",
      },
    },
  },
  preview: {
    title: "Una boleta, revisada",
    caption:
      "Después de leer una boleta, puedes revisar el local, los artículos y el total antes de guardarla.",
    imageAlt:
      "Pantalla de revisión de una boleta de panadería, con sus artículos y el total extraído.",
  },
  cta: {
    title: "Empieza a ordenar tus boletas",
    description: "Crea una cuenta y guarda la próxima boleta que recibas.",
    signedInTitle: "Tus boletas te están esperando",
    signedInDescription: "Abre la aplicación y continúa desde donde quedaste.",
  },
};
