import { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './App.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const typeColors = {
  fire: '#FDDFDF', grass: '#DEFDE0', electric: '#FCF7DE', water: '#DEF3FD',
  ground: '#f4e7da', rock: '#d5d5d4', fairy: '#fceaff', poison: '#98d7a5',
  bug: '#f8d5a3', dragon: '#97b3e6', psychic: '#eaeda1', flying: '#F5F5F5',
  fighting: '#E6E0D4', normal: '#F5F5F5'
};

function App() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. NUEVO ESTADO PARA EL FILTRO (Por defecto 'all')
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const fetchPokemons = async () => {
      try {
        const randomOffset = Math.floor(Math.random() * 800);
        const initialResponse = await axios.get(`https://pokeapi.co/api/v2/pokemon?limit=12&offset=${randomOffset}`);

        const detailPromises = initialResponse.data.results.map(pokemon =>
          axios.get(pokemon.url)
        );

        const detailedResponses = await Promise.all(detailPromises);
        setPokemons(detailedResponses.map(res => res.data));
        setLoading(false);
      } catch (error) {
        console.error("Error:", error);
        setLoading(false);
      }
    };

    fetchPokemons();
  }, []);

  // 2. DEFINICIÓN DE TODOS LOS DATASETS
  const allDatasets = [
    {
      label: 'HP',
      data: pokemons.map(poke => poke.stats[0].base_stat),
      backgroundColor: '#FF6384',
      borderRadius: 4,
      key: 'hp' // Identificador para filtrar
    },
    {
      label: 'Ataque',
      data: pokemons.map(poke => poke.stats[1].base_stat),
      backgroundColor: '#36A2EB',
      borderRadius: 4,
      key: 'attack'
    },
    {
      label: 'Defensa',
      data: pokemons.map(poke => poke.stats[2].base_stat),
      backgroundColor: '#FFCE56',
      borderRadius: 4,
      key: 'defense'
    },
    {
      label: 'Velocidad',
      data: pokemons.map(poke => poke.stats[5].base_stat),
      backgroundColor: '#4BC0C0',
      borderRadius: 4,
      key: 'speed'
    },
  ];

  // 3. LÓGICA DE FILTRADO: Si no es 'all', filtramos el array
  const filteredDatasets = activeFilter === 'all'
    ? allDatasets
    : allDatasets.filter(ds => ds.key === activeFilter);

  const chartData = {
    labels: pokemons.map(poke => poke.name),
    datasets: filteredDatasets, // Usamos la data filtrada
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, // Ocultamos la leyenda por defecto porque usaremos botones
      title: { display: false },
    },
    scales: {
      x: { grid: { display: false } },
      y: { grid: { color: '#f0f0f0' }, beginAtZero: true }
    }
  };

  if (loading) return (
    <div className="loading-container">
      <div className="pokeball-spinner"></div>
      <h2>Escaneando Área...</h2>
    </div>
  );

  return (
    <div className="container">
      <header className="dashboard-header">
        <div className="logo-area">
          <img
            src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/great-ball.png"
            alt="Super Ball"
            className="logo-img"
          />
          <h1>PokeStats</h1>
        </div>
        <p>Monitor de Rendimiento Pokémon v2.0</p>
      </header>

      {/* KPI GRID */}
      <div className="kpi-grid">
        <div className="kpi-card glass">
          <h3>Más Veloz</h3>
          <p className="kpi-number" style={{ color: '#4BC0C0' }}>
            {Math.max(...pokemons.map(p => p.stats[5].base_stat))}
          </p>
          <span className="kpi-label">Base Speed</span>
        </div>
        <div className="kpi-card glass">
          <h3>Tanque (Max HP)</h3>
          <p className="kpi-number" style={{ color: '#FF6384' }}>
            {Math.max(...pokemons.map(p => p.stats[0].base_stat))}
          </p>
          <span className="kpi-label">Hit Points</span>
        </div>
        <div className="kpi-card glass">
          <h3>Poder Total</h3>
          <p className="kpi-number" style={{ color: '#36A2EB' }}>
            {pokemons.reduce((acc, curr) => acc + curr.stats[1].base_stat, 0)}
          </p>
          <span className="kpi-label">Suma de Ataque</span>
        </div>
        <div className="kpi-card glass">
          <h3>Tamaño Equipo</h3>
          <p className="kpi-number" style={{ color: '#9966FF' }}>
            {pokemons.length}
          </p>
          <span className="kpi-label">Pokémon</span>
        </div>
      </div>

      <div className="main-content">
        {/* GRÁFICO CON BOTONES DE CONTROL */}
        <section className="chart-section glass">
          <div className="chart-header">
            <h2>Análisis de Escuadrón</h2>
            {/* 4. BOTONES DE FILTRO */}
            <div className="filter-controls">
              <button
                className={activeFilter === 'all' ? 'active' : ''}
                onClick={() => setActiveFilter('all')}>Todo</button>
              <button
                className={activeFilter === 'hp' ? 'active hp' : ''}
                onClick={() => setActiveFilter('hp')}>Vida</button>
              <button
                className={activeFilter === 'attack' ? 'active atk' : ''}
                onClick={() => setActiveFilter('attack')}>Ataque</button>
              <button
                className={activeFilter === 'defense' ? 'active def' : ''}
                onClick={() => setActiveFilter('defense')}>Defensa</button>
              <button
                className={activeFilter === 'speed' ? 'active spd' : ''}
                onClick={() => setActiveFilter('speed')}>Velocidad</button>
            </div>
          </div>

          <div className="canvas-wrapper">
            <Bar options={chartOptions} data={chartData} />
          </div>
        </section>

        {/* LISTA DE POKEMON */}
        <section className="cards-grid">
          {pokemons.map((poke) => {
            const type = poke.types[0].type.name;
            const backgroundColor = typeColors[type] || '#F5F5F5';

            return (
              <div key={poke.id} className="poke-card" style={{ backgroundColor }}>
                <div className="card-id">#{poke.id.toString().padStart(3, '0')}</div>

                <div className="img-container">
                  <img
                    src={poke.sprites.other['official-artwork'].front_default || poke.sprites.front_default}
                    alt={poke.name}
                  />
                </div>

                <div className="card-info">
                  <h3>{poke.name}</h3>
                  <div className="types">
                    {poke.types.map(t => (
                      <span key={t.type.name} className="type-pill">
                        {t.type.name}
                      </span>
                    ))}
                  </div>

                  {/* Renderizamos Stats condicionalmente según el filtro también en la tarjeta (Opcional, pero queda genial) */}
                  <div className="mini-stats">
                    {(activeFilter === 'all' || activeFilter === 'hp') && (
                      <div className="stat-row">
                        <span>HP</span>
                        <div className="stat-bar"><div style={{ width: `${Math.min(poke.stats[0].base_stat, 150) / 1.5}%`, background: '#FF6384' }}></div></div>
                      </div>
                    )}
                    {(activeFilter === 'all' || activeFilter === 'attack') && (
                      <div className="stat-row">
                        <span>ATK</span>
                        <div className="stat-bar"><div style={{ width: `${Math.min(poke.stats[1].base_stat, 150) / 1.5}%`, background: '#36A2EB' }}></div></div>
                      </div>
                    )}
                    {(activeFilter === 'all' || activeFilter === 'defense') && (
                      <div className="stat-row">
                        <span>DEF</span>
                        <div className="stat-bar"><div style={{ width: `${Math.min(poke.stats[2].base_stat, 150) / 1.5}%`, background: '#FFCE56' }}></div></div>
                      </div>
                    )}
                    {(activeFilter === 'all' || activeFilter === 'speed') && (
                      <div className="stat-row">
                        <span>SPD</span>
                        <div className="stat-bar"><div style={{ width: `${Math.min(poke.stats[5].base_stat, 150) / 1.5}%`, background: '#4BC0C0' }}></div></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </section>
      </div>
    </div>
  );
}

export default App;