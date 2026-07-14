// No necesitamos axios realmente ya que simularemos todo en el front-end directamente.
// Pero conservaremos la firma idéntica de las funciones exportadas.

// Helper para simular latencia de red
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Inicializar la base de datos local si no existe
const initLocalDb = () => {
  if (!localStorage.getItem("local_db_usuarios")) {
    // Usuario inicial de prueba
    localStorage.setItem(
      "local_db_usuarios",
      JSON.stringify([
        {
          id: 1,
          nombre: "Usuario Demo",
          correo: "demo@ecorecicla.com",
          password: "demo",
          puntos: 120, // Puntos por defecto para que prueben el canje de premios de inmediato
        },
      ])
    );
  }
  if (!localStorage.getItem("local_db_historial")) {
    localStorage.setItem(
      "local_db_historial",
      JSON.stringify([
        {
          id: 1,
          codigo: "RECICLA-854576",
          tipo: "botella_plastico",
          puntos: 5,
          fecha: new Date(Date.now() - 3600000 * 2).toISOString(), // hace 2 horas
          usuario_id: 1,
        },
        {
          id: 2,
          codigo: "RECICLA-483920",
          tipo: "botella_vidrio",
          puntos: 5,
          fecha: new Date(Date.now() - 3600000 * 24).toISOString(), // hace 1 día
          usuario_id: 1,
        },
      ])
    );
  }
  if (!localStorage.getItem("local_db_canjes")) {
    localStorage.setItem("local_db_canjes", JSON.stringify([]));
  }
};

initLocalDb();

// Funciones auxiliares para leer/escribir base de datos local
const getUsuarios = (): any[] => {
  return JSON.parse(localStorage.getItem("local_db_usuarios") || "[]");
};

const saveUsuarios = (usuarios: any[]) => {
  localStorage.setItem("local_db_usuarios", JSON.stringify(usuarios));
};

const getHistoriales = (): any[] => {
  return JSON.parse(localStorage.getItem("local_db_historial") || "[]");
};

const saveHistoriales = (historial: any[]) => {
  localStorage.setItem("local_db_historial", JSON.stringify(historial));
};

const getCanjes = (): any[] => {
  return JSON.parse(localStorage.getItem("local_db_canjes") || "[]");
};

const saveCanjes = (canjes: any[]) => {
  localStorage.setItem("local_db_canjes", JSON.stringify(canjes));
};

// Obtener el usuario autenticado actualmente según el token "recicla_token"
const getUsuarioActual = (): any | null => {
  const token = localStorage.getItem("recicla_token");
  if (!token) return null;
  
  // El token simulado será "token-ID"
  const match = token.match(/^token-(\d+)$/);
  if (!match) return null;
  
  const userId = parseInt(match[1]);
  const usuarios = getUsuarios();
  return usuarios.find((u) => u.id === userId) || null;
};

// Guardar cambios del usuario actual
const saveUsuarioActual = (usuario: any) => {
  const usuarios = getUsuarios();
  const index = usuarios.findIndex((u) => u.id === usuario.id);
  if (index !== -1) {
    usuarios[index] = usuario;
    saveUsuarios(usuarios);
  }
};

// Servicios de Autenticación
export const authService = {
  async registro(nombre: string, correo: string, password: string) {
    await delay(300);
    const usuarios = getUsuarios();
    
    // Validar si ya existe el correo
    const existe = usuarios.find((u) => u.correo.toLowerCase() === correo.toLowerCase());
    if (existe) {
      return { success: false, message: "El correo ya está registrado por otro usuario." };
    }

    const nuevoUsuario = {
      id: usuarios.length > 0 ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1,
      nombre,
      correo: correo.toLowerCase(),
      password,
      puntos: 0,
    };

    usuarios.push(nuevoUsuario);
    saveUsuarios(usuarios);

    const token = `token-${nuevoUsuario.id}`;
    localStorage.setItem("recicla_token", token);

    return {
      success: true,
      token,
      usuario: {
        id: nuevoUsuario.id,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        puntos: nuevoUsuario.puntos,
      },
    };
  },

  async login(correo: string, password: string) {
    await delay(350);
    const usuarios = getUsuarios();
    
    const usuario = usuarios.find(
      (u) => u.correo.toLowerCase() === correo.toLowerCase() && u.password === password
    );

    if (!usuario) {
      return { success: false, message: "Correo o contraseña incorrectos." };
    }

    const token = `token-${usuario.id}`;
    localStorage.setItem("recicla_token", token);

    return {
      success: true,
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        puntos: usuario.puntos,
      },
    };
  },

  async getPerfil() {
    await delay(100);
    const usuario = getUsuarioActual();
    if (!usuario) {
      return { success: false, message: "No autorizado. Sesión inválida." };
    }

    return {
      success: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        puntos: usuario.puntos,
      },
    };
  },
};

// Servicios de Escaneo e Historial
export const scanService = {
  async enviarCodigo(codigo: string) {
    await delay(400);
    const usuario = getUsuarioActual();
    if (!usuario) {
      throw new Error("Sesión inválida o expirada.");
    }

    // Verificar si el código ya fue escaneado por alguien
    const historial = getHistoriales();
    const yaEscaneado = historial.find((h) => h.codigo === codigo);
    if (yaEscaneado) {
      return { success: false, message: "Este código de reciclaje ya ha sido utilizado." };
    }

    // El código puede ser cualquiera generado o introducido. Si coincide con el código de un QR generado en el simulador de tacho inteligente:
    const qrActivoRaw = localStorage.getItem("local_db_qr_activo");
    let puntosGanados = 5; // por defecto 5 puntos

    if (qrActivoRaw) {
      const qrActivo = JSON.parse(qrActivoRaw);
      if (qrActivo.codigo === codigo) {
        puntosGanados = qrActivo.puntos;
        // Limpiamos el qr activo para que no se use doble vez
        localStorage.removeItem("local_db_qr_activo");
      }
    }

    // Otorgar puntos al usuario
    usuario.puntos += puntosGanados;
    saveUsuarioActual(usuario);

    // Añadir al historial
    const nuevoEscaneo = {
      id: historial.length > 0 ? Math.max(...historial.map((h) => h.id)) + 1 : 1,
      codigo,
      tipo: "deposito_automatico",
      puntos: puntosGanados,
      fecha: new Date().toISOString(),
      usuario_id: usuario.id,
    };

    historial.push(nuevoEscaneo);
    saveHistoriales(historial);

    return {
      success: true,
      message: `Has recibido +${puntosGanados} puntos ecológicos por tu depósito.`,
      puntosGanados,
      totalPoints: usuario.puntos,
    };
  },

  async generarCodigoQr() {
    await delay(250);
    // Genera un código QR aleatorio de depósito y lo guarda como activo en la "base de datos" del tacho inteligente
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const codigo = `RECICLA-${randomNum}`;
    const puntos = 5;

    const qrCodeObj = { codigo, puntos };
    localStorage.setItem("local_db_qr_activo", JSON.stringify(qrCodeObj));

    return {
      success: true,
      qrCode: qrCodeObj,
    };
  },

  async getHistorial() {
    await delay(150);
    const usuario = getUsuarioActual();
    if (!usuario) {
      return { success: false, message: "No autorizado." };
    }

    const todosLosEscaneos = getHistoriales();
    const todosLosCanjes = getCanjes();

    // Filtrar por el id de usuario autenticado
    const historialUsuario = todosLosEscaneos.filter((h) => h.usuario_id === usuario.id);
    const canjesUsuario = todosLosCanjes.filter((c) => c.usuario_id === usuario.id);

    // Ordenar de más reciente a más antiguo
    historialUsuario.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
    canjesUsuario.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

    return {
      success: true,
      historial: historialUsuario,
      canjes: canjesUsuario,
    };
  },

  async canjearRecompensa(recompensaNombre: string, costo: number) {
    await delay(300);
    const usuario = getUsuarioActual();
    if (!usuario) {
      throw new Error("Sesión inválida o expirada.");
    }

    if (usuario.puntos < costo) {
      return { success: false, message: "No tienes suficientes puntos ecológicos para canjear este premio." };
    }

    // Descontar puntos
    usuario.puntos -= costo;
    saveUsuarioActual(usuario);

    // Guardar canje en el historial
    const canjes = getCanjes();
    const nuevoCanje = {
      id: canjes.length > 0 ? Math.max(...canjes.map((c) => c.id)) + 1 : 1,
      recompensaNombre,
      costo,
      codigoTicket: `CNJ-${Math.floor(100000 + Math.random() * 900000)}-${costo}`,
      fecha: new Date().toISOString(),
      usuario_id: usuario.id,
    };

    canjes.push(nuevoCanje);
    saveCanjes(canjes);

    return {
      success: true,
      totalPoints: usuario.puntos,
    };
  },
};

export default {};
