const urlApi = 'https://pokeapi.co/api/v2/pokemon/';
const urlMovesApi = 'https://pokeapi.co/api/v2/move/';
const urlItemsApi = 'https://pokeapi.co/api/v2/item/';
const cantidadPorPagina = 50;
let inicioActual = 0;
let totalPokemones = 0;
let moduloActual = 'pokemon';
const equipoKey = 'pokedexEquipo';
let equipo = cargarEquipo();
const estilosTipos = {
  normal: { color: '#a8a77a' },
  fire: { color: '#ee8130' },
  water: { color: '#6390f0' },
  electric: { color: '#f7d02c' },
  grass: { color: '#7ac74c' },
  ice: { color: '#96d9d6' },
  fighting: { color: '#c22e28' },
  poison: { color: '#a33ea1' },
  ground: { color: '#e2bf65' },
  flying: { color: '#a98ff3' },
  psychic: { color: '#f95587' },
  bug: { color: '#a6b91a' },
  rock: { color: '#b6a136' },
  ghost: { color: '#735797' },
  dragon: { color: '#6f35fc' },
  dark: { color: '#705746' },
  steel: { color: '#b7b7ce' },
  fairy: { color: '#d685ad' }
};

let tipoActual = '';
let generacionActual = '';

async function cargarTipos() {
  try {
    const respuesta = await fetch('https://pokeapi.co/api/v2/type/');
    const datos = await respuesta.json();
    const select = document.getElementById('typeFilter');
    datos.results.forEach((tipo) => {
      const option = document.createElement('option');
      option.value = tipo.name;
      option.textContent = mayus(tipo.name);
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Error cargando tipos:', error);
  }
}

async function cargarGeneraciones() {
  try {
    const respuesta = await fetch('https://pokeapi.co/api/v2/generation/');
    const datos = await respuesta.json();
    const select = document.getElementById('generationFilter');

    datos.results.forEach((generacion, index) => {
      const option = document.createElement('option');
      option.value = generacion.name;
      option.textContent = `Generacion ${index + 1}`;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Error cargando generaciones:', error);
  }
}

function filtrarPorTipo() {
  tipoActual = document.getElementById('typeFilter').value;
  inicioActual = 0;
  cargarPokemones();
}

function filtrarPorGeneracion() {
  generacionActual = document.getElementById('generationFilter').value;
  inicioActual = 0;
  cargarPokemones();
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const tbuscar = document.getElementById('searchInput');
  const moveSearchInput = document.getElementById('moveSearchInput');
  const itemSearchInput = document.getElementById('itemSearchInput');
  const btnanterior = document.getElementById('previousButton');
  const btnsiguiente = document.getElementById('nextButton');
  const teamBtn = document.getElementById('teamButton');
  const homeBtn = document.getElementById('homeButton');
  const typeFilter = document.getElementById('typeFilter');
  const generationFilter = document.getElementById('generationFilter');

  loginForm.addEventListener('submit', entrarAlPrograma);
  btnanterior.addEventListener('click', irAnterior);
  btnsiguiente.addEventListener('click', irSiguiente);
  teamBtn.addEventListener('click', mostrarEquipo);
  document.querySelectorAll('#darkModeButton, #darkModeButtonMoves, #darkModeButtonItems').forEach((button) => {
    button.addEventListener('click', toggleDarkMode);
  });

  homeBtn.addEventListener('click', () => {
    cambiarModulo('pokemon');
    inicioActual = 0;
    tipoActual = '';
    generacionActual = '';
    typeFilter.value = '';
    generationFilter.value = '';
    cargarPokemones();
  });

  typeFilter.addEventListener('change', filtrarPorTipo);
  generationFilter.addEventListener('change', filtrarPorGeneracion);
  document.getElementById('pokemonModuleButton').addEventListener('click', () => cambiarModulo('pokemon'));
  document.getElementById('movesModuleButton').addEventListener('click', () => cambiarModulo('moves'));
  document.getElementById('itemsModuleButton').addEventListener('click', () => cambiarModulo('items'));

  tbuscar.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      buscarPokemon();
    }
  });

  moveSearchInput.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      buscarMovimiento();
    }
  });

  itemSearchInput.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      buscarItem();
    }
  });

  document.querySelector('.close').addEventListener('click', cerrarModal);
  document.querySelector('.close-team').addEventListener('click', cerrarTeamModal);
  document.querySelector('.close-rename').addEventListener('click', cerrarRenameModal);
  document.getElementById('renameForm').addEventListener('submit', guardarNuevoNombre);
  window.addEventListener('click', (event) => {
    const target = event.target;
    if (target.id === 'modal') {
      cerrarModal();
    }
    if (target.id === 'teamModal') {
      cerrarTeamModal();
    }
    if (target.id === 'renameModal') {
      cerrarRenameModal();
    }
  });

  cargarTipos();
  cargarGeneraciones();
  cargarPokemones();
  cargarListaMovimientos();
  cargarListaItems();
});

function entrarAlPrograma(event) {
  event.preventDefault();
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
}

function cambiarModulo(modulo) {
  moduloActual = modulo;

  document.getElementById('pokemonSection').classList.toggle('hidden', modulo !== 'pokemon');
  document.getElementById('moveSection').classList.toggle('hidden', modulo !== 'moves');
  document.getElementById('itemSection').classList.toggle('hidden', modulo !== 'items');
  document.getElementById('pokemonControls').classList.toggle('hidden', modulo !== 'pokemon');
  document.getElementById('moveControls').classList.toggle('hidden', modulo !== 'moves');
  document.getElementById('itemControls').classList.toggle('hidden', modulo !== 'items');
  document.getElementById('pokemonModuleButton').classList.toggle('active', modulo === 'pokemon');
  document.getElementById('movesModuleButton').classList.toggle('active', modulo === 'moves');
  document.getElementById('itemsModuleButton').classList.toggle('active', modulo === 'items');

  if (modulo === 'pokemon') {
    mostrarBotones(true);
  } else if (modulo === 'moves') {
    cargarListaMovimientos();
    mostrarBotones(false);
  } else {
    cargarListaItems();
    mostrarBotones(false);
  }
}

async function buscarPokemon() {
  const tbuscar = document.getElementById('searchInput');
  const contenedor = document.getElementById('pokemonContainer');
  const txtbusq = tbuscar.value.trim().toLowerCase();

  if (!txtbusq) {
    contenedor.innerHTML = '<div class="pokemon-card error">Escribe el nombre o el numero de un Pokemon.</div>';
    mostrarBotones(false);
    return;
  }

  contenedor.innerHTML = '<div class="pokemon-card loading">Buscando Pokemon...</div>';
  mostrarBotones(false);

  try {
    const respuesta = await fetch(`${urlApi}${encodeURIComponent(txtbusq)}`);
    if (!respuesta.ok) {
      throw new Error();
    }

    const pokemon = await respuesta.json();
    mostrarTarjetas([pokemon]);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se encontro ese Pokemon.</div>';
  }

  tbuscar.value = '';
}

async function buscarMovimiento() {
  const input = document.getElementById('moveSearchInput');
  const contenedor = document.getElementById('moveContainer');
  const textoBusqueda = normalizarBusquedaApi(input.value);

  if (!textoBusqueda) {
    contenedor.innerHTML = '<div class="pokemon-card error">Escribe el nombre de un movimiento.</div>';
    return;
  }

  contenedor.innerHTML = '<div class="pokemon-card loading">Buscando movimiento...</div>';

  try {
    const respuesta = await fetch(`${urlMovesApi}${encodeURIComponent(textoBusqueda)}`);
    if (!respuesta.ok) {
      throw new Error();
    }

    const movimiento = await respuesta.json();
    mostrarTarjetasMovimientos([movimiento]);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se encontro ese movimiento.</div>';
  }
}

async function buscarItem() {
  const input = document.getElementById('itemSearchInput');
  const contenedor = document.getElementById('itemContainer');
  const textoBusqueda = normalizarBusquedaApi(input.value);

  if (!textoBusqueda) {
    contenedor.innerHTML = '<div class="pokemon-card error">Escribe el nombre de un item.</div>';
    return;
  }

  contenedor.innerHTML = '<div class="pokemon-card loading">Buscando item...</div>';

  try {
    const respuesta = await fetch(`${urlItemsApi}${encodeURIComponent(textoBusqueda)}`);
    if (!respuesta.ok) {
      throw new Error();
    }

    const item = await respuesta.json();
    mostrarTarjetasItems([item]);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se encontro ese item.</div>';
  }
}

async function cargarListaMovimientos() {
  const contenedor = document.getElementById('moveContainer');
  contenedor.innerHTML = '<div class="pokemon-card loading">Cargando movimientos...</div>';

  try {
    const respuesta = await fetch('https://pokeapi.co/api/v2/move?limit=24');
    const datos = await respuesta.json();
    const movimientos = await Promise.all(
      datos.results.map(async (movimiento) => {
        const detalle = await fetch(movimiento.url);
        return detalle.json();
      })
    );
    mostrarTarjetasMovimientos(movimientos);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se pudieron cargar los movimientos.</div>';
  }
}

async function cargarListaItems() {
  const contenedor = document.getElementById('itemContainer');
  contenedor.innerHTML = '<div class="pokemon-card loading">Cargando items...</div>';

  try {
    const respuesta = await fetch('https://pokeapi.co/api/v2/item?limit=24');
    const datos = await respuesta.json();
    const items = await Promise.all(
      datos.results.map(async (item) => {
        const detalle = await fetch(item.url);
        return detalle.json();
      })
    );
    mostrarTarjetasItems(items);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se pudieron cargar los items.</div>';
  }
}

function cargarEquipo() {
  const equipoGuardado = localStorage.getItem(equipoKey);
  return equipoGuardado ? JSON.parse(equipoGuardado) : [];
}

function guardarEquipo() {
  localStorage.setItem(equipoKey, JSON.stringify(equipo));
}

function agregarAlEquipo(pokemon) {
  if (equipo.find((item) => item.id === pokemon.id)) {
    mostrarMensajeModal('Este Pokémon ya está en el equipo.', 'warning');
    return;
  }

  if (equipo.length >= 6) {
    mostrarMensajeModal('El equipo ya tiene 6 Pokémon.', 'warning');
    return;
  }

  const pokemonParaEquipo = {
    ...pokemon,
    customName: pokemon.customName || ''
  };
  equipo.push(pokemonParaEquipo);
  guardarEquipo();
  mostrarMensajeModal('Pokémon agregado al equipo.', 'success');
}

function mostrarMensajeModal(texto, tipo = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = texto;
  toast.className = `toast show ${tipo}`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 2500);
}

function mostrarEquipo() {
  const modal = document.getElementById('teamModal');
  const teamBody = document.getElementById('team-body');

  if (!equipo.length) {
    teamBody.innerHTML = '<p>No hay Pokémon en el equipo. Agrega uno desde el modal del Pokémon.</p>';
  } else {
    teamBody.innerHTML = equipo.map((pokemon) => {
      const nombreMostrar = pokemon.customName || mayus(pokemon.name);
      const tipos = pokemon.types.map((tipo) => crearBurbujaTipo(tipo.type.name)).join('');
      return `
        <div class="team-card">
          <img src="${pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default || ''}" alt="${pokemon.name}">
          <div class="team-card-info">
            <p><strong>${nombreMostrar}</strong></p>
            <p>#${String(pokemon.id).padStart(3, '0')}</p>
            <div class="tipos-pokemon">${tipos}</div>
          </div>
          <div class="team-card-actions">
            <button class="rename-team-btn" data-id="${pokemon.id}">Renombrar</button>
            <button class="remove-team-btn" data-id="${pokemon.id}">Eliminar</button>
          </div>
        </div>
      `;
    }).join('');
  }

  modal.style.display = 'block';
  setTimeout(() => modal.classList.add('show'), 10);

  document.querySelectorAll('.rename-team-btn').forEach((button) => {
    button.addEventListener('click', () => mostrarRenameModal(Number(button.dataset.id)));
  });

  document.querySelectorAll('.remove-team-btn').forEach((button) => {
    button.addEventListener('click', () => {
      eliminarDelEquipo(Number(button.dataset.id));
      mostrarEquipo();
    });
  });
}

function eliminarDelEquipo(pokemonId) {
  equipo = equipo.filter((item) => item.id !== pokemonId);
  guardarEquipo();
}

function mostrarRenameModal(pokemonId) {
  const pokemon = equipo.find((item) => item.id === pokemonId);
  if (!pokemon) return;

  document.getElementById('renamePokemonId').value = pokemonId;
  document.getElementById('renameInput').value = pokemon.customName || mayus(pokemon.name);

  const renameModal = document.getElementById('renameModal');
  renameModal.style.display = 'block';
  setTimeout(() => renameModal.classList.add('show'), 10);
}

function guardarNuevoNombre(event) {
  event.preventDefault();
  const pokemonId = Number(document.getElementById('renamePokemonId').value);
  const nuevoNombre = document.getElementById('renameInput').value.trim();
  const pokemon = equipo.find((item) => item.id === pokemonId);
  if (!pokemon) return;

  pokemon.customName = nuevoNombre;
  guardarEquipo();
  cerrarRenameModal();
  mostrarEquipo();
}

function cerrarTeamModal() {
  const modal = document.getElementById('teamModal');
  modal.classList.remove('show');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

function cerrarRenameModal() {
  const modal = document.getElementById('renameModal');
  modal.classList.remove('show');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

async function cargarPokemones() {
  const contenedor = document.getElementById('pokemonContainer');
  contenedor.innerHTML = '<div class="pokemon-card loading">Cargando Pokemones...</div>';

  try {
    let pokemones = [];
    if (tipoActual || generacionActual) {
      let nombresFiltrados = null;

      if (tipoActual) {
        const respuestaTipo = await fetch(`https://pokeapi.co/api/v2/type/${tipoActual}`);
        const datosTipo = await respuestaTipo.json();
        nombresFiltrados = new Set(datosTipo.pokemon.map((entrada) => entrada.pokemon.name));
      }

      if (generacionActual) {
        const respuestaGeneracion = await fetch(`https://pokeapi.co/api/v2/generation/${generacionActual}`);
        const datosGeneracion = await respuestaGeneracion.json();
        const especiesOrdenadas = [...datosGeneracion.pokemon_species].sort(
          (a, b) => extraerIdDeUrl(a.url) - extraerIdDeUrl(b.url)
        );
        const nombresGeneracion = especiesOrdenadas.map((especie) => especie.name);

        if (nombresFiltrados) {
          nombresFiltrados = nombresGeneracion.filter((nombre) => nombresFiltrados.has(nombre));
        } else {
          nombresFiltrados = nombresGeneracion;
        }
      } else if (nombresFiltrados) {
        nombresFiltrados = Array.from(nombresFiltrados);
      }

      const nombresPaginados = nombresFiltrados.slice(inicioActual, inicioActual + cantidadPorPagina);
      const pokemonesFiltrados = await Promise.all(
        nombresPaginados.map((nombre) => obtenerPokemonPorNombre(nombre))
      );
      pokemones = pokemonesFiltrados.filter(Boolean);
      totalPokemones = nombresFiltrados.length;
    } else {
      const respuestaLista = await fetch(`${urlApi}?limit=${cantidadPorPagina}&offset=${inicioActual}`);
      const datosLista = await respuestaLista.json();
      totalPokemones = datosLista.count;
      pokemones = await Promise.all(
        datosLista.results.map(async (pokemon) => {
          const respuestaDetalle = await fetch(pokemon.url);
          return respuestaDetalle.json();
        })
      );
    }

    mostrarTarjetas(pokemones);
    mostrarBotones(true);
  } catch {
    contenedor.innerHTML = '<div class="pokemon-card error">No se pudieron cargar los Pokemones.</div>';
    mostrarBotones(false);
  }
}

function mostrarTarjetas(listaPokemones) {
  const contenedor = document.getElementById('pokemonContainer');

  if (!listaPokemones.length) {
    contenedor.innerHTML = '<div class="pokemon-card error">No hay Pokemones para mostrar.</div>';
    return;
  }

  const tarjetas = listaPokemones.map((pokemon) => {
    const imagen =
      pokemon.sprites.other?.['official-artwork']?.front_default ||
      pokemon.sprites.front_default ||
      '';
    const primerTipo = pokemon.types[0]?.type.name || 'normal';
    const colorBorde = obtenerColorTipo(primerTipo);
    const tipos = pokemon.types.map((tipo) => crearBurbujaTipo(tipo.type.name)).join('');

    return `
      <article class="pokemon-card" style="border-color: ${colorBorde}; cursor: pointer;">
        <img src="${imagen}" alt="${pokemon.name}">
        <h2>${mayus(pokemon.name)}</h2>
        <div class="pokemon-info">
          <div><strong>Numero:</strong> #${String(pokemon.id).padStart(3, '0')}</div>
          <div class="tipos-pokemon">${tipos}</div>
        </div>
      </article>
    `;
  }).join('');

  contenedor.innerHTML = tarjetas;

  document.querySelectorAll('#pokemonContainer .pokemon-card').forEach((card, index) => {
    if (!card.classList.contains('loading') && !card.classList.contains('error')) {
      card.addEventListener('click', () => mostrarDetalles(listaPokemones[index]));
    }
  });
}

function mostrarTarjetasMovimientos(listaMovimientos) {
  const contenedor = document.getElementById('moveContainer');

  if (!listaMovimientos.length) {
    contenedor.innerHTML = '<div class="pokemon-card error">No hay movimientos para mostrar.</div>';
    return;
  }

  contenedor.innerHTML = listaMovimientos.map((movimiento) => `
    <article class="pokemon-card info-card" data-move-name="${movimiento.name}">
      <span class="card-label">Movimiento</span>
      <h2>${formatearNombre(movimiento.name)}</h2>
      <div class="pokemon-info">
        <div><strong>Tipo:</strong> ${formatearNombre(movimiento.type?.name || 'sin tipo')}</div>
        <div><strong>Categoria:</strong> ${formatearNombre(movimiento.damage_class?.name || 'sin categoria')}</div>
        <div><strong>Poder:</strong> ${movimiento.power ?? 'N/A'}</div>
        <div><strong>Precision:</strong> ${movimiento.accuracy ?? 'N/A'}</div>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('[data-move-name]').forEach((card, index) => {
    card.addEventListener('click', () => mostrarDetalleMovimiento(listaMovimientos[index]));
  });
}

function mostrarTarjetasItems(listaItems) {
  const contenedor = document.getElementById('itemContainer');

  if (!listaItems.length) {
    contenedor.innerHTML = '<div class="pokemon-card error">No hay items para mostrar.</div>';
    return;
  }

  contenedor.innerHTML = listaItems.map((item) => `
    <article class="pokemon-card info-card" data-item-name="${item.name}">
      <span class="card-label">Item</span>
      <img src="${item.sprites?.default || ''}" alt="${item.name}">
      <h2>${formatearNombre(item.name)}</h2>
      <div class="pokemon-info">
        <div><strong>Costo:</strong> ${item.cost || 0}</div>
        <div><strong>Categoria:</strong> ${formatearNombre(item.category?.name || 'sin categoria')}</div>
        <div><strong>Atributos:</strong> ${item.attributes.length || 0}</div>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('[data-item-name]').forEach((card, index) => {
    card.addEventListener('click', () => mostrarDetalleItem(listaItems[index]));
  });
}

function irSiguiente() {
  if (inicioActual + cantidadPorPagina < totalPokemones) {
    inicioActual += cantidadPorPagina;
    cargarPokemones();
  }
}

function irAnterior() {
  if (inicioActual >= cantidadPorPagina) {
    inicioActual -= cantidadPorPagina;
    cargarPokemones();
  }
}

function mostrarBotones(mostrar) {
  const btnanterior = document.getElementById('previousButton');
  const btnsiguiente = document.getElementById('nextButton');
  const textoPagina = document.getElementById('pageInfo');

  if (!mostrar || moduloActual !== 'pokemon') {
    btnanterior.style.display = 'none';
    btnsiguiente.style.display = 'none';
    textoPagina.textContent = '';
    return;
  }

  const paginaActual = Math.floor(inicioActual / cantidadPorPagina) + 1;
  const totalPaginas = Math.ceil(totalPokemones / cantidadPorPagina);

  btnanterior.style.display = inicioActual === 0 ? 'none' : 'inline-block';
  btnsiguiente.style.display = inicioActual + cantidadPorPagina >= totalPokemones ? 'none' : 'inline-block';
  textoPagina.textContent = `Pagina ${paginaActual} de ${totalPaginas}`;
}

function crearBurbujaTipo(tipo) {
  const estilo = estilosTipos[tipo] || { color: '#777' };

  return `
    <span class="tipo-burbuja" style="background-color: ${estilo.color};">
      <span>${mayus(tipo)}</span>
    </span>
  `;
}

function obtenerColorTipo(tipo) {
  return estilosTipos[tipo]?.color || '#777';
}

function extraerIdDeUrl(url) {
  const partes = url.split('/').filter(Boolean);
  return Number(partes[partes.length - 1]);
}

async function obtenerPokemonPorNombre(nombre) {
  try {
    const respuesta = await fetch(`${urlApi}${encodeURIComponent(nombre)}`);
    if (!respuesta.ok) {
      return null;
    }

    return await respuesta.json();
  } catch {
    return null;
  }
}

function normalizarBusquedaApi(texto) {
  return texto.trim().toLowerCase().replace(/\s+/g, '-');
}

function formatearNombre(texto) {
  return texto
    .split('-')
    .map((parte) => mayus(parte))
    .join(' ');
}

function mayus(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

async function mostrarDetalles(pokemon) {
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');

  const imagenPrincipal = pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default || '';
  const spriteDefault = pokemon.sprites.front_default || '';
  const spriteShiny = pokemon.sprites.front_shiny || '';
  const tipos = pokemon.types.map((tipo) => crearBurbujaTipo(tipo.type.name)).join('');
  const habilidades = pokemon.abilities.map((ability) => mayus(ability.ability.name)).join(', ');

  const statsHtml = pokemon.stats.map((stat) => {
    const nombre = mayus(stat.stat.name.replace('-', ' '));
    const valor = stat.base_stat;
    const porcentaje = Math.min(100, (valor / 255) * 100);
    return `
      <div class="stat-bar">
        <span class="stat-name">${nombre}</span>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${porcentaje}%"></div>
        </div>
        <span class="stat-value">${valor}</span>
      </div>
    `;
  }).join('');

  const baseMoves = pokemon.moves
    .map((move) => {
      const niveles = move.version_group_details
        .filter((detalle) => detalle.move_learn_method.name === 'level-up')
        .map((detalle) => detalle.level_learned_at)
        .filter((nivel) => nivel > 0);
      return {
        nombre: move.move.name,
        nivel: niveles.length ? Math.min(...niveles) : 999
      };
    })
    .sort((a, b) => a.nivel - b.nivel || a.nombre.localeCompare(b.nombre))
    .slice(0, 10)
    .map((move) => formatearNombre(move.nombre));

  const movesHtml = baseMoves.length > 0
    ? baseMoves.join(', ')
    : pokemon.moves.slice(0, 10).map((move) => formatearNombre(move.move.name)).join(', ');

  const speciesResponse = await fetch(pokemon.species.url);
  const species = await speciesResponse.json();
  const evolutionResponse = await fetch(species.evolution_chain.url);
  const evolutionChain = await evolutionResponse.json();

  function getEvolutionLine(chain) {
    const line = [];
    function traverse(node) {
      line.push(node.species.name);
      if (node.evolves_to.length > 0) {
        traverse(node.evolves_to[0]);
      }
    }
    traverse(chain);
    return line;
  }

  const line = getEvolutionLine(evolutionChain.chain);
  const currentName = pokemon.name.toLowerCase();
  const index = line.indexOf(currentName);

  let prevPokemon = null;
  let nextPokemon = null;
  if (index > 0) {
    const prevResponse = await fetch(`${urlApi}${encodeURIComponent(line[index - 1])}`);
    prevPokemon = await prevResponse.json();
  }
  if (index >= 0 && index < line.length - 1) {
    const nextResponse = await fetch(`${urlApi}${encodeURIComponent(line[index + 1])}`);
    nextPokemon = await nextResponse.json();
  }

  let evolutionsHtml = '';
  if (prevPokemon) {
    const prevImg = prevPokemon.sprites.other?.['official-artwork']?.front_default || prevPokemon.sprites.front_default || '';
    evolutionsHtml += `
      <div class="evolution-item evolution-prev" title="${mayus(prevPokemon.name)}">
        <img src="${prevImg}" alt="${prevPokemon.name}">
        <span>${mayus(prevPokemon.name)} (Anterior)</span>
      </div>
    `;
  }

  evolutionsHtml += `
    <div class="evolution-item evolution-current" title="${mayus(pokemon.name)}">
      <img src="${imagenPrincipal}" alt="${pokemon.name}">
      <span>${mayus(pokemon.name)} (Actual)</span>
    </div>
  `;

  if (nextPokemon) {
    const nextImg = nextPokemon.sprites.other?.['official-artwork']?.front_default || nextPokemon.sprites.front_default || '';
    evolutionsHtml += `
      <div class="evolution-item evolution-next" title="${mayus(nextPokemon.name)}">
        <img src="${nextImg}" alt="${nextPokemon.name}">
        <span>${mayus(nextPokemon.name)} (Siguiente)</span>
      </div>
    `;
  }

  if (line.length === 1) {
    evolutionsHtml = '<p>Este Pokémon no tiene evoluciones.</p>';
  }

  const spritesHtml = `
    <div class="sprite-section">
      <div class="sprite-card">
        <img src="${spriteDefault}" alt="Sprite base ${pokemon.name}">
        <p>Sprite Base</p>
      </div>
      <div class="sprite-card">
        <img src="${spriteShiny}" alt="Sprite shiny ${pokemon.name}">
        <p>Sprite Shiny</p>
      </div>
    </div>
  `;

  modalBody.innerHTML = `
    <div class="detail-header">
      <img src="${imagenPrincipal}" alt="${pokemon.name}" class="main-artwork">
      <div class="detail-header-info">
        <h2>${mayus(pokemon.name)}</h2>
        <p><strong>ID:</strong> #${String(pokemon.id).padStart(3, '0')}</p>
        <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
        <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
        <p><strong>Habilidades:</strong> ${habilidades}</p>
      </div>
    </div>
    <div class="pokemon-info">
      <div class="tipos-pokemon">${tipos}</div>
      ${spritesHtml}
      <div class="stats-section">
        <h3>Estadísticas Base</h3>
        ${statsHtml}
      </div>
      <div class="additional-info">
        <h3>Movimientos de Base</h3>
        <p>${movesHtml}</p>
        <h3>Evoluciones</h3>
        <div class="evolutions">${evolutionsHtml}</div>
      </div>
      <button id="addTeamButton" class="modal-action-button">Agregar al equipo</button>
      <div id="modal-message" class="modal-message"></div>
    </div>
  `;

  if (prevPokemon) {
    document.querySelector('.evolution-prev').addEventListener('click', () => mostrarDetalles(prevPokemon));
  }
  if (nextPokemon) {
    document.querySelector('.evolution-next').addEventListener('click', () => mostrarDetalles(nextPokemon));
  }

  document.getElementById('addTeamButton').addEventListener('click', () => agregarAlEquipo(pokemon));

  modal.style.display = 'block';
  setTimeout(() => modal.classList.add('show'), 10);
}

function mostrarDetalleMovimiento(movimiento) {
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const efecto = movimiento.effect_entries.find((entry) => entry.language.name === 'en')?.short_effect || 'Sin descripcion disponible.';
  const pokemones = movimiento.learned_by_pokemon
    .map((pokemon) => `<span class="modal-chip">${formatearNombre(pokemon.name)}</span>`)
    .join('');

  modalBody.innerHTML = `
    <div class="detail-header">
      <div class="detail-header-info">
        <span class="card-label">Movimiento</span>
        <h2>${formatearNombre(movimiento.name)}</h2>
        <p><strong>Tipo:</strong> ${formatearNombre(movimiento.type?.name || 'sin tipo')}</p>
        <p><strong>Categoria:</strong> ${formatearNombre(movimiento.damage_class?.name || 'sin categoria')}</p>
        <p><strong>Poder:</strong> ${movimiento.power ?? 'N/A'}</p>
        <p><strong>Precision:</strong> ${movimiento.accuracy ?? 'N/A'}</p>
        <p><strong>PP:</strong> ${movimiento.pp ?? 'N/A'}</p>
      </div>
    </div>
    <div class="modal-section">
      <h3>Efecto</h3>
      <p>${efecto}</p>
    </div>
    <div class="modal-section">
      <h3>Pokemon que pueden aprenderlo</h3>
      <div class="modal-list">${pokemones || '<p>No hay Pokemon listados para este movimiento.</p>'}</div>
    </div>
  `;

  modal.style.display = 'block';
  setTimeout(() => modal.classList.add('show'), 10);
}

function mostrarDetalleItem(item) {
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');
  const efecto = item.effect_entries.find((entry) => entry.language.name === 'en')?.short_effect || 'Sin descripcion disponible.';
  const atributos = item.attributes.map((atributo) => `<span class="modal-chip">${formatearNombre(atributo.name)}</span>`).join('');

  modalBody.innerHTML = `
    <div class="detail-header">
      <img src="${item.sprites?.default || ''}" alt="${item.name}" class="main-artwork">
      <div class="detail-header-info">
        <span class="card-label">Item</span>
        <h2>${formatearNombre(item.name)}</h2>
        <p><strong>Costo:</strong> ${item.cost || 0}</p>
        <p><strong>Categoria:</strong> ${formatearNombre(item.category?.name || 'sin categoria')}</p>
        <p><strong>Fling Power:</strong> ${item.fling_power ?? 'N/A'}</p>
      </div>
    </div>
    <div class="modal-section">
      <h3>Efecto</h3>
      <p>${efecto}</p>
    </div>
    <div class="modal-section">
      <h3>Atributos</h3>
      <div class="modal-list">${atributos || '<p>Este item no tiene atributos listados.</p>'}</div>
    </div>
  `;

  modal.style.display = 'block';
  setTimeout(() => modal.classList.add('show'), 10);
}

function cerrarModal() {
  const modal = document.getElementById('modal');
  modal.classList.remove('show');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

function toggleDarkMode() {
  const body = document.body;
  const darkModeButtons = document.querySelectorAll('#darkModeButton, #darkModeButtonMoves, #darkModeButtonItems');
  body.classList.toggle('dark-mode');
  const icono = body.classList.contains('dark-mode')
    ? '<img src="pokebolaclara.png" alt="modo claro" class="img-modo">'
    : '<img src="pokebolaobscuro.png" alt="modo obscuro" class="img-modo">';

  darkModeButtons.forEach((button) => {
    button.innerHTML = icono;
  });
}
