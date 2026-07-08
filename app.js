// CALCU-LOT Mobile Revisions App Logic
document.addEventListener('DOMContentLoaded', () => {
  
  // State Configuration
  const state = {
    theme: 'dark',
    balance: 1000,
    accountType: 'standard', // standard | cent
    riskType: 'percent', // percent | dollar
    riskValue: 1,
    instrument: 'major', // major | jpy | gold
    autoDetect: true,
    manualPips: 0,
    entry: 0,
    sl: 0,
    tp: 0
  };

  // DOM Elements
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const sunIcon = document.getElementById('sunIcon');
  const moonIcon = document.getElementById('moonIcon');

  // Account Settings
  const balanceInput = document.getElementById('balanceInput');
  const accountStandardBtn = document.getElementById('accountStandardBtn');
  const accountCentBtn = document.getElementById('accountCentBtn');

  // Risk Settings
  const riskPercentBtn = document.getElementById('riskPercentBtn');
  const riskDollarBtn = document.getElementById('riskDollarBtn');
  const riskInput = document.getElementById('riskInput');
  const riskInputLabel = document.getElementById('riskInputLabel');
  const riskSymbolSuffix = document.getElementById('riskSymbolSuffix');
  const riskPresetsContainer = document.getElementById('riskPresetsContainer');

  // Instrument Settings
  const autoDetectToggle = document.getElementById('autoDetectToggle');
  const instMajorBtn = document.getElementById('instMajorBtn');
  const instJpyBtn = document.getElementById('instJpyBtn');
  const instGoldBtn = document.getElementById('instGoldBtn');
  const instrumentGrid = document.getElementById('instrumentGrid');

  // Input Containers
  const autoDetectOnContainer = document.getElementById('autoDetectOnContainer');
  const autoDetectOffContainer = document.getElementById('autoDetectOffContainer');

  // Inputs
  const entryInput = document.getElementById('entryInput');
  const slInput = document.getElementById('slInput');
  const tpInput = document.getElementById('tpInput');
  const manualPipsInput = document.getElementById('manualPipsInput');

  // Outputs
  const positionBadge = document.getElementById('positionBadge');
  const mainLotOutput = document.getElementById('mainLotOutput');
  const copyLotBtn = document.getElementById('copyLotBtn');
  const copyIcon = document.getElementById('copyIcon');
  const checkIcon = document.getElementById('checkIcon');
  const copyBtnText = document.getElementById('copyBtnText');

  const slPipsOutput = document.getElementById('slPipsOutput');
  const tpPipsOutput = document.getElementById('tpPipsOutput');
  const rrRatioOutput = document.getElementById('rrRatioOutput');
  const riskDollarOutput = document.getElementById('riskDollarOutput');
  const rewardDollarOutput = document.getElementById('rewardDollarOutput');
  const pipValInfo = document.getElementById('pipValInfo');

  // --- INITIALIZATION ---
  init();

  function init() {
    loadSettings();
    applyTheme();
    setupEventListeners();
    updateAccountTypeUI();
    updateRiskTypeUI();
    updateInstrumentUI();
    updateFormVisibility();
    calculate();
  }

  // --- STORAGE & SETTINGS ---
  function loadSettings() {
    // Theme
    if (localStorage.getItem('theme')) {
      state.theme = localStorage.getItem('theme');
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      state.theme = 'light';
    }

    // Account Data
    if (localStorage.getItem('balance')) {
      state.balance = parseFloat(localStorage.getItem('balance'));
      balanceInput.value = state.balance;
    } else {
      balanceInput.value = '';
    }

    if (localStorage.getItem('accountType')) {
      state.accountType = localStorage.getItem('accountType');
    }

    // Risk Settings
    if (localStorage.getItem('riskType')) {
      state.riskType = localStorage.getItem('riskType');
    }
    if (localStorage.getItem('riskValue')) {
      state.riskValue = parseFloat(localStorage.getItem('riskValue'));
      riskInput.value = state.riskValue;
    } else {
      riskInput.value = state.riskType === 'percent' ? 1 : 10;
      state.riskValue = parseFloat(riskInput.value);
    }

    // Auto-detect settings
    if (localStorage.getItem('autoDetect') !== null) {
      state.autoDetect = localStorage.getItem('autoDetect') === 'true';
      autoDetectToggle.checked = state.autoDetect;
    }

    // Instrument setting
    if (localStorage.getItem('instrument')) {
      state.instrument = localStorage.getItem('instrument');
    }
  }

  function saveSettings() {
    localStorage.setItem('balance', state.balance);
    localStorage.setItem('accountType', state.accountType);
    localStorage.setItem('riskType', state.riskType);
    localStorage.setItem('riskValue', state.riskValue);
    localStorage.setItem('autoDetect', state.autoDetect);
    localStorage.setItem('instrument', state.instrument);
    localStorage.setItem('theme', state.theme);
  }

  // --- THEME ---
  function applyTheme() {
    if (state.theme === 'dark') {
      htmlEl.classList.add('dark');
      sunIcon.classList.remove('hidden');
      moonIcon.classList.add('hidden');
    } else {
      htmlEl.classList.remove('dark');
      sunIcon.classList.add('hidden');
      moonIcon.classList.remove('hidden');
    }
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveSettings();
  }

  // --- UI UPDATERS ---
  function updateAccountTypeUI() {
    const activeClass = "flex-1 rounded text-xs font-bold uppercase transition-all bg-indigo-600 text-white shadow-sm";
    const inactiveClass = "flex-1 rounded text-xs font-bold uppercase transition-all text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/30";

    if (state.accountType === 'standard') {
      accountStandardBtn.className = activeClass;
      accountCentBtn.className = inactiveClass;
    } else {
      accountStandardBtn.className = inactiveClass;
      accountCentBtn.className = activeClass;
    }
  }

  function updateRiskTypeUI() {
    if (state.riskType === 'percent') {
      riskPercentBtn.className = "px-2.5 py-0.5 rounded text-[10px] font-bold uppercase transition-all bg-indigo-600 text-white shadow-sm";
      riskDollarBtn.className = "px-2.5 py-0.5 rounded text-[10px] font-bold uppercase transition-all text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200";
      riskInputLabel.textContent = "Risiko (%)";
      riskSymbolSuffix.textContent = "%";
      
      // Show presets
      riskPresetsContainer.classList.remove('hidden');
      updatePresetsContainer();
    } else {
      riskPercentBtn.className = "px-2.5 py-0.5 rounded text-[10px] font-bold uppercase transition-all text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200";
      riskDollarBtn.className = "px-2.5 py-0.5 rounded text-[10px] font-bold uppercase transition-all bg-indigo-600 text-white shadow-sm";
      riskInputLabel.textContent = "Risiko ($)";
      riskSymbolSuffix.textContent = "$";
      
      // Hide presets
      riskPresetsContainer.classList.add('hidden');
    }
  }

  function updatePresetsContainer() {
    riskPresetsContainer.innerHTML = '';
    const presets = [0.5, 1.0, 2.0, 3.0];
    presets.forEach(val => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn py-1 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/50 text-xs font-semibold active:scale-95 transition-all text-slate-650 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
      btn.textContent = `${val}%`;
      btn.addEventListener('click', () => {
        state.riskValue = val;
        riskInput.value = val;
        saveSettings();
        calculate();
      });
      riskPresetsContainer.appendChild(btn);
    });
  }

  function updateInstrumentUI() {
    // Reset instrument buttons styling
    const buttons = [
      { el: instMajorBtn, val: 'major' },
      { el: instJpyBtn, val: 'jpy' },
      { el: instGoldBtn, val: 'gold' }
    ];

    buttons.forEach(item => {
      if (state.autoDetect) {
        // Normal state styling
        item.el.removeAttribute('disabled');
        if (state.instrument === item.val) {
          item.el.className = 'inst-btn py-1.5 px-1.5 rounded-lg bg-indigo-600 text-white border border-indigo-500 text-center flex flex-col items-center justify-center shadow-md active:scale-95 transition-all';
        } else {
          item.el.className = 'inst-btn py-1.5 px-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-700/50 text-slate-600 dark:text-slate-400 text-center flex flex-col items-center justify-center active:scale-95 transition-all';
        }
      } else {
        // Disabled / faded styling when Auto-Detect is OFF
        item.el.setAttribute('disabled', 'true');
        item.el.className = 'inst-btn py-1.5 px-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 text-slate-350 dark:text-slate-600 text-center flex flex-col items-center justify-center opacity-50 cursor-not-allowed';
      }
    });
  }

  function updateFormVisibility() {
    if (state.autoDetect) {
      autoDetectOnContainer.classList.remove('hidden');
      autoDetectOffContainer.classList.add('hidden');
    } else {
      autoDetectOnContainer.classList.add('hidden');
      autoDetectOffContainer.classList.remove('hidden');
    }
  }

  // --- CALCULATION LOGIC ---
  function calculate() {
    // Sync state values from UI inputs
    state.balance = parseFloat(balanceInput.value) || 0;
    state.riskValue = parseFloat(riskInput.value) || 0;
    state.entry = parseFloat(entryInput.value) || 0;
    state.sl = parseFloat(slInput.value) || 0;
    state.tp = parseFloat(tpInput.value) || 0;
    state.manualPips = parseFloat(manualPipsInput.value) || 0;

    // 1. Calculate Nominal Risk ($)
    let nominalRisk = 0;
    if (state.riskType === 'percent') {
      nominalRisk = state.balance * (state.riskValue / 100);
    } else {
      nominalRisk = state.riskValue;
    }

    // 2. Set pip multiplier based on active Account Type
    // Standard: 10, Cent: 0.10
    const pipMultiplier = state.accountType === 'standard' ? 10 : 0.10;

    // Render Information Tag for Pip Value
    if (state.accountType === 'standard') {
      pipValInfo.textContent = 'Pip Value: $10 / Lot (Standard)';
    } else {
      pipValInfo.textContent = 'Pip Value: $0.10 (10¢) / Lot (Cent)';
    }

    // 3. Evaluate Pips and Directions
    let jarakPips = 0;
    let jarakTppips = 0;
    let lotResult = 0;
    let rewardResult = 0;
    let rrRatio = 0;

    // Check states
    let isValid = true;
    let directionMsg = 'WAITING FOR INPUTS';

    if (state.balance <= 0) {
      isValid = false;
      directionMsg = 'SET BALANCES';
    } else if (state.riskValue <= 0) {
      isValid = false;
      directionMsg = 'SET RISK';
    }

    if (state.autoDetect) {
      // Auto-Detect mode logic
      if (isValid) {
        if (state.entry <= 0) {
          isValid = false;
          directionMsg = 'SET ENTRY PRICE';
        } else if (state.sl <= 0) {
          isValid = false;
          directionMsg = 'SET STOP LOSS';
        } else if (state.entry === state.sl) {
          isValid = false;
          directionMsg = 'SL CANNOT EQUAL ENTRY';
        }
      }

      if (isValid) {
        // Set decimal divider based on active instrument
        // Major (5 Dec) = 0.0001, JPY (3 Dec) = 0.01, Gold = 0.1
        let divisionFactor = 0.0001;
        if (state.instrument === 'jpy') {
          divisionFactor = 0.01;
        } else if (state.instrument === 'gold') {
          divisionFactor = 0.1;
        }

        // Calculate SL distance in Pips
        jarakPips = Math.abs(state.entry - state.sl) / divisionFactor;

        // Calculate Lot size: Lot = Risk / (Jarak Pips * pipMultiplier)
        if (jarakPips > 0) {
          lotResult = nominalRisk / (jarakPips * pipMultiplier);
        }

        // Calculate TP distance and Reward if TP is entered
        if (state.tp > 0) {
          jarakTppips = Math.abs(state.entry - state.tp) / divisionFactor;
          rewardResult = lotResult * jarakTppips * pipMultiplier;
          if (jarakPips > 0) {
            rrRatio = jarakTppips / jarakPips;
          }
        }

        // Dynamic Position Badge
        if (state.entry > state.sl) {
          positionBadge.textContent = 'BUY POSITION';
          positionBadge.className = 'px-5 py-1 rounded-full text-[10px] font-black font-heading tracking-widest uppercase transition-all duration-300 border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 dark:border-emerald-500/40 shadow-glow-buy animate-pulse';
        } else {
          positionBadge.textContent = 'SELL POSITION';
          positionBadge.className = 'px-5 py-1 rounded-full text-[10px] font-black font-heading tracking-widest uppercase transition-all duration-300 border bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 dark:border-rose-500/40 shadow-glow-sell animate-pulse';
        }
      } else {
        // Show invalid message
        positionBadge.textContent = directionMsg;
        positionBadge.className = 'px-5 py-1 rounded-full text-[10px] font-black font-heading tracking-widest uppercase transition-all duration-300 border bg-slate-200 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-350 dark:border-slate-700/60 shadow-sm';
      }
    } else {
      // Manual Mode (Auto-Detect is OFF)
      if (isValid) {
        if (state.manualPips <= 0) {
          isValid = false;
          directionMsg = 'MASUKKAN SL VALID';
        }
      }

      if (isValid) {
        jarakPips = state.manualPips;
        lotResult = nominalRisk / (jarakPips * pipMultiplier);
        
        positionBadge.textContent = 'MANUAL PIPS MODE';
        positionBadge.className = 'px-5 py-1 rounded-full text-[10px] font-black font-heading tracking-widest uppercase transition-all duration-300 border bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 border-indigo-500/35 dark:border-indigo-500/40 shadow-glow-brand';
      } else {
        positionBadge.textContent = directionMsg;
        positionBadge.className = 'px-5 py-1 rounded-full text-[10px] font-black font-heading tracking-widest uppercase transition-all duration-300 border bg-slate-200 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-350 dark:border-slate-700/60 shadow-sm';
      }

      // Hide TP indicators since there's no entry/TP input
      jarakTppips = 0;
      rewardResult = 0;
      rrRatio = 0;
    }

    // 4. Formatting Output Values
    const formattedLot = (isValid && lotResult > 0 && isFinite(lotResult)) ? lotResult : 0;
    const formattedSlPips = (isValid && jarakPips > 0) ? jarakPips : 0;
    const formattedTpPips = (isValid && jarakTppips > 0) ? jarakTppips : 0;
    const formattedRisk = isValid ? nominalRisk : 0;
    const formattedReward = (isValid && rewardResult > 0) ? rewardResult : 0;
    const formattedRR = (isValid && rrRatio > 0) ? rrRatio : 0;

    // Render Outputs to DOM
    mainLotOutput.textContent = formattedLot.toFixed(2);
    slPipsOutput.textContent = `${formattedSlPips.toFixed(1)} Pips`;
    
    if (state.autoDetect) {
      tpPipsOutput.textContent = `${formattedTpPips.toFixed(1)} Pips`;
      rrRatioOutput.textContent = `1 : ${formattedRR.toFixed(1)}`;
      rewardDollarOutput.textContent = `+$${formattedReward.toFixed(2)}`;
    } else {
      tpPipsOutput.textContent = `-`;
      rrRatioOutput.textContent = `-`;
      rewardDollarOutput.textContent = `-`;
    }

    riskDollarOutput.textContent = `-$${formattedRisk.toFixed(2)}`;
  }

  // --- EVENT LISTENERS ---
  function setupEventListeners() {
    // Theme Toggle
    themeToggleBtn.addEventListener('click', toggleTheme);

    // Inputs (Real-time updates)
    const activeInputs = [
      balanceInput,
      riskInput,
      entryInput,
      slInput,
      tpInput,
      manualPipsInput
    ];

    activeInputs.forEach(input => {
      input.addEventListener('input', () => {
        calculate();
        saveSettings();
      });
    });

    // Account Type Segmented Button Actions
    accountStandardBtn.addEventListener('click', () => {
      state.accountType = 'standard';
      updateAccountTypeUI();
      calculate();
      saveSettings();
    });

    accountCentBtn.addEventListener('click', () => {
      state.accountType = 'cent';
      updateAccountTypeUI();
      calculate();
      saveSettings();
    });

    // Risk Mode Switches (% / $)
    riskPercentBtn.addEventListener('click', () => {
      state.riskType = 'percent';
      updateRiskTypeUI();
      calculate();
      saveSettings();
    });

    riskDollarBtn.addEventListener('click', () => {
      state.riskType = 'dollar';
      updateRiskTypeUI();
      calculate();
      saveSettings();
    });

    // Auto Detect Toggle Actions
    autoDetectToggle.addEventListener('change', (e) => {
      state.autoDetect = e.target.checked;
      updateFormVisibility();
      updateInstrumentUI();
      calculate();
      saveSettings();
    });

    // Instrument Selection Button Actions
    const instButtons = [
      { el: instMajorBtn, val: 'major' },
      { el: instJpyBtn, val: 'jpy' },
      { el: instGoldBtn, val: 'gold' }
    ];

    instButtons.forEach(btn => {
      btn.el.addEventListener('click', () => {
        if (!state.autoDetect) return; // Do nothing if Auto-Detect is OFF
        state.instrument = btn.val;
        updateInstrumentUI();
        calculate();
        saveSettings();
      });
    });

    // Copy to Clipboard (navigator.clipboard)
    copyLotBtn.addEventListener('click', () => {
      const copyVal = mainLotOutput.textContent;
      navigator.clipboard.writeText(copyVal).then(() => {
        // Success animation feedback
        copyIcon.classList.add('hidden');
        checkIcon.classList.remove('hidden');
        copyBtnText.textContent = 'Tersalin!';
        copyLotBtn.classList.replace('bg-indigo-600', 'bg-emerald-600');

        setTimeout(() => {
          copyIcon.classList.remove('hidden');
          checkIcon.classList.add('hidden');
          copyBtnText.textContent = 'Salin';
          copyLotBtn.classList.replace('bg-emerald-600', 'bg-indigo-600');
        }, 2000);
      }).catch(err => {
        console.error('Penyalinan lot ke memori HP gagal: ', err);
      });
    });
  }

});
