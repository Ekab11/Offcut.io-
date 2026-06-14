/**
 * OFF/CUT.IO - Client-Side Interactive Lead Engine
 * Fully independent static single-page application orchestrator.
 * Designed directly for static zero-infrastructure environments like GitHub Pages.
 */

// Global constant keys for local storage
const LOCAL_STORAGE_KEY = "offcut_subscribers";

// Demo Initial Data (Identical to previous Node.js server demo file state)
const DEMO_SUBSCRIBERS = [
  { 
    email: "adenike.coker@lagosdesignlab.ng", 
    role: "Fashion Designer", 
    notes: "Sourcing premium hand-dyed Adire Alabele indigo cotton scraps and high-end imported silk crepe for zero-waste patchwork garments.", 
    source: "Instagram", 
    timestamp: new Date(Date.now() - 3.6e6 * 24).toISOString() 
  },
  { 
    email: "tunde.adebayo@iseyinweavers.ng", 
    role: "Material Supplier", 
    notes: "Aseyori Weavers Guild in Iseyin. We have 50kg of salvage edge-cuts and remnants of sanyan/alaari handwoven Aso-Oke strips for young designers.", 
    source: "WhatsApp Group", 
    timestamp: new Date(Date.now() - 3.6e6 * 12).toISOString() 
  },
  { 
    email: "chioma.ndu@abatextiles.com.ng", 
    role: "Studio / Business", 
    notes: "Managing surplus leftover rolls of imported Italian wool suiting and premium Akwete handloom margins from Aba tailoring hubs.", 
    source: "Direct Referral", 
    timestamp: new Date(Date.now() - 3.6e6 * 4).toISOString() 
  },
  { 
    email: "kofi.mensah@accraloops.gh", 
    role: "Fashion Designer", 
    notes: "Looking to recover genuine handwoven Kente strips and vintage Ankara wax block scraps to upcycle with premium discarded linen rolls.", 
    source: "LinkedIn", 
    timestamp: new Date(Date.now() - 1.8e6).toISOString() 
  }
];

// STATE CONTROLLER
let currentView = "home"; // "home" or "admin"
let chosenSourcingRole = "DIYer / Crafter"; // Default selected waitlist role
let currentRoleFilter = "All"; // Active admin filter tab
let searchQuery = ""; // Active search query for table filtering

// Initialize subscriber collections in localStorage if absent
function getStoredSubscribers() {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEMO_SUBSCRIBERS));
    return DEMO_SUBSCRIBERS;
  }
  try {
    return JSON.parse(data);
  } catch (err) {
    console.error("Failed to parse local subscribers, resetting to demo", err);
    return DEMO_SUBSCRIBERS;
  }
}

function saveStoredSubscribers(subscribers) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(subscribers));
  // Keep counters synchronized globally across all UI widgets
  updateAllSubscribersCounters();
}

// SYNCHRONIZED COUNT METRICS
function updateAllSubscribersCounters() {
  const subs = getStoredSubscribers();
  const count = subs.length;

  // Update dynamic count text nodes across different sections
  const tickerCount = document.getElementById("ticker-makers-count");
  if (tickerCount) tickerCount.textContent = count;

  const heroCount = document.getElementById("hero-makers-count");
  if (heroCount) heroCount.textContent = count;

  // Update Admin dashboard widgets
  updateAdminKPIs(subs);
}

// RENDER ADMIN DASHBOARD STATISTICS
function updateAdminKPIs(subs) {
  const total = subs.length;
  const designers = subs.filter(s => s.role === "Fashion Designer").length;
  const suppliers = subs.filter(s => s.role === "Material Supplier").length;
  const crafterDiy = subs.filter(s => s.role === "DIYer / Crafter" || s.role.includes("DIY")).length;
  const studioBusiness = subs.filter(s => s.role === "Studio / Business").length;
  const individualAteliers = crafterDiy + studioBusiness;

  const totalLeadsEl = document.getElementById("stat-total-leads");
  if (totalLeadsEl) totalLeadsEl.textContent = total;

  const designersEl = document.getElementById("stat-designers");
  if (designersEl) designersEl.textContent = designers;

  const designersShareEl = document.getElementById("stat-designers-share");
  if (designersShareEl) {
    const share = total > 0 ? Math.round((designers / total) * 100) : 0;
    designersShareEl.textContent = `${share}% share`;
  }

  const suppliersEl = document.getElementById("stat-suppliers");
  if (suppliersEl) suppliersEl.textContent = suppliers;

  const suppliersShareEl = document.getElementById("stat-suppliers-share");
  if (suppliersShareEl) {
    const share = total > 0 ? Math.round((suppliers / total) * 100) : 0;
    suppliersShareEl.textContent = `${share}% share`;
  }

  const makersDiyEl = document.getElementById("stat-makers-diy");
  if (makersDiyEl) makersDiyEl.textContent = individualAteliers;
}

// TOGGLE HOME VS SECURED ADMIN PANEL VIEWS
function handleViewTransition(view) {
  currentView = view;
  const homeSection = document.getElementById("home-view");
  const adminSection = document.getElementById("admin-view");
  const toggleBtnText = document.getElementById("toggle-view-text");
  const toggleBtnIcon = document.querySelector("#toggle-view-btn i");

  // Sync address bar hash history visually
  const newHash = view === "admin" ? "#admin" : "";
  window.history.pushState(null, "", window.location.pathname + newHash);

  if (view === "admin") {
    homeSection.classList.add("hidden");
    adminSection.classList.remove("hidden");
    
    // Toggle navigation button styles and text
    if (toggleBtnText) toggleBtnText.textContent = "Go to Landing Page";
    if (toggleBtnIcon) {
      toggleBtnIcon.setAttribute("data-lucide", "table-properties");
    }
    
    // Auto populate the active waitlist directory table
    renderLeadsTable();
  } else {
    adminSection.classList.add("hidden");
    homeSection.classList.remove("hidden");
    
    if (toggleBtnText) toggleBtnText.textContent = "Admin View";
    if (toggleBtnIcon) {
      toggleBtnIcon.setAttribute("data-lucide", "shield-check");
    }
  }

  // Refresh lucide icons to parse any new element attributes
  lucide.createIcons();
  
  // High-end smooth focus scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ROLE PICKER INTERACTIVE BUTTON COMPONENT
function initRoleSelection() {
  const pickerButtons = document.querySelectorAll(".role-picker-btn");
  pickerButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const selectedRole = btn.getAttribute("data-role");
      chosenSourcingRole = selectedRole;

      // Update segment button high contrast styles
      pickerButtons.forEach(b => {
        if (b.getAttribute("data-role") === selectedRole) {
          b.className = "role-picker-btn px-3 py-2.5 text-[10px] uppercase font-bold tracking-wider border rounded-none transition-all text-center cursor-pointer bg-[#1A1A1A] text-white border-[#1A1A1A]";
        } else {
          b.className = "role-picker-btn px-3 py-2.5 text-[10px] uppercase font-bold tracking-wider border rounded-none transition-all text-center cursor-pointer bg-transparent text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:border-brand-charcoal hover:text-brand-charcoal";
        }
      });
    });
  });
}

// PROCESS HERP FORM WAITLIST SUBSCRIPTION
function initRegistrationForm() {
  const form = document.getElementById("waitlist-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailInput = document.getElementById("email");
    const notesInput = document.getElementById("notes");
    const email = emailInput.value.trim();
    const notes = notesInput.value.trim();

    if (!email || !email.includes("@")) {
      showFormAlert("error", "Format Error", "Please provide a valid studio email address.");
      return;
    }

    const subs = getStoredSubscribers();
    const isDuplicate = subs.some(s => s.email.toLowerCase() === email.toLowerCase());

    if (isDuplicate) {
      showFormAlert("success", "Notification Active", "You're already on our early access list for Circular releases!");
      emailInput.value = "";
      notesInput.value = "";
      return;
    }

    // Construct fresh client-side subscriber lead card
    const newLead = {
      email: email,
      role: chosenSourcingRole,
      notes: notes,
      source: "Direct App Landing",
      timestamp: new Date().toISOString()
    };

    subs.push(newLead);
    saveStoredSubscribers(subs);

    showFormAlert("success", "Subscribed Successfully", "Welcome to Offcut! You have subscribed to high-fashion alerts.");
    
    // Clear form inputs
    emailInput.value = "";
    notesInput.value = "";
  });
}

// DYNAMIC ALERT FEEDBACK SYSTEM
function showFormAlert(type, title, text) {
  const alertBox = document.getElementById("waitlist-response-alert");
  const successIcon = document.getElementById("alert-icon-success");
  const errorIcon = document.getElementById("alert-icon-error");
  const titleEl = document.getElementById("alert-title");
  const textEl = document.getElementById("alert-text");

  if (!alertBox) return;

  // Clear previous configurations
  alertBox.classList.remove("hidden", "bg-[#FCFBF4]", "text-[#1E5C2D]", "border-emerald-800/20", "bg-[#FDF2F2]", "text-[#A81F1F]", "border-red-500/20");
  successIcon.classList.add("hidden");
  errorIcon.classList.add("hidden");

  // Re-configure active theme
  if (type === "success") {
    alertBox.classList.add("bg-[#FCFBF4]", "text-[#1E5C2D]", "border", "border-emerald-800/20");
    successIcon.classList.remove("hidden");
  } else {
    alertBox.classList.add("bg-[#FDF2F2]", "text-[#A81F1F]", "border", "border-red-500/20");
    errorIcon.classList.remove("hidden");
  }

  titleEl.textContent = title;
  textEl.textContent = text;
  
  // Make active alert box visible on landing page grid
  alertBox.classList.remove("hidden");
}

// RENDER AND POPULATE DIRECTORY TABLE WITH QUERY FILTERS
function renderLeadsTable() {
  const tableRows = document.getElementById("leads-table-rows");
  const emptyState = document.getElementById("table-empty-state");
  const showingSummary = document.getElementById("showing-summary-text");

  if (!tableRows) return;

  const subscribers = getStoredSubscribers();

  // Apply Search Logic across active records
  const filtered = subscribers.filter(sub => {
    // Role tabs logic
    const matchesFilter = currentRoleFilter === "All" || sub.role === currentRoleFilter;

    // Search query matching criteria
    const searchLower = searchQuery.toLowerCase();
    const emailMatches = sub.email.toLowerCase().includes(searchLower);
    const notesMatches = (sub.notes || "").toLowerCase().includes(searchLower);
    const sourceMatches = (sub.source || "").toLowerCase().includes(searchLower);
    const matchesSearch = searchLower === "" || emailMatches || notesMatches || sourceMatches;

    return matchesFilter && matchesSearch;
  });

  // Clear previous layouts
  tableRows.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    if (showingSummary) showingSummary.textContent = `Showing 0 of ${subscribers.length} subscribers`;
    return;
  }

  emptyState.classList.add("hidden");

  // Loop filtered elements and construct markup injection blocks
  filtered.forEach((sub, i) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-zinc-50/70 transition-colors";

    // Build categories visual badge colors consistently
    let badgeClass = "bg-zinc-100 border-zinc-200 text-zinc-700";
    if (sub.role === "Fashion Designer") {
      badgeClass = "bg-[#FCF5F2] border-[#F1E0DA] text-[#A66E5A]";
    } else if (sub.role === "Material Supplier") {
      badgeClass = "bg-[#F3F6F2] border-[#E2EADA] text-[#5C6255]";
    }

    const timestampFormatted = sub.timestamp ? new Date(sub.timestamp).toLocaleString() : "Unknown";
    const notesFormatted = sub.notes ? sub.notes : `<span class="text-zinc-300 italic">No notes</span>`;

    tr.innerHTML = `
      <td class="py-4 px-6 font-mono text-xs select-all text-[#1A1A1A]">
        ${sub.email}
      </td>
      <td class="py-4 px-6">
        <span class="inline-flex items-center px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold border rounded-none ${badgeClass}">
          ${sub.role}
        </span>
      </td>
      <td class="py-4 px-6 font-serif italic max-w-xs truncate text-[#4A4A45]" title="${sub.notes || ''}">
        ${notesFormatted}
      </td>
      <td class="py-4 px-6 text-[10px] text-zinc-550 font-mono">
        ${sub.source || "Direct Website"}
      </td>
      <td class="py-4 px-6 text-[10px] text-zinc-550 font-mono">
        ${timestampFormatted}
      </td>
      <td class="py-4 px-6 text-right select-none">
        <button
          data-email="${sub.email}"
          class="delete-lead-btn p-1 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition-all cursor-pointer inline-flex bg-transparent border-0"
          title="Delete Lead"
        >
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </td>
    `;

    tableRows.appendChild(tr);
  });

  if (showingSummary) {
    showingSummary.textContent = `Showing ${filtered.length} of ${subscribers.length} subscribers`;
  }

  // Bind fresh delete listeners
  document.querySelectorAll(".delete-lead-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const emailToDelete = btn.getAttribute("data-email");
      handleDeleteSubscription(emailToDelete);
    });
  });

  // Re-instantiate Lucide icon tags in rows
  lucide.createIcons();
}

// OPERATE DELETE SUBSCRIBER FLOW
function handleDeleteSubscription(email) {
  if (!email) return;

  const confirmation = window.confirm(`Are you sure you want to remove ${email} from the early access waitlist?`);
  if (!confirmation) return;

  const subs = getStoredSubscribers();
  const filtered = subs.filter(s => s.email.toLowerCase() !== email.toLowerCase());

  saveStoredSubscribers(filtered);
  renderLeadsTable();
}

// DEVELOPER SANDBOX QUICK-INSERT CONTROLLER
function initSandboxTestBench() {
  const form = document.getElementById("sandbox-insert-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailInput = document.getElementById("test-email");
    const roleInput = document.getElementById("test-role");
    const notesInput = document.getElementById("test-notes");

    const email = emailInput.value.trim();
    const role = roleInput.value;
    const notes = notesInput.value.trim();

    const msgBox = document.getElementById("sandbox-msg");
    const msgText = document.getElementById("sandbox-msg-text");

    if (!email || !email.includes("@")) {
      msgBox.className = "mt-3 text-xs p-2 rounded-none flex items-center space-x-2 bg-red-50 text-red-800";
      msgText.textContent = "Please provide a valid email format.";
      msgBox.classList.remove("hidden");
      return;
    }

    const subs = getStoredSubscribers();
    const isDuplicate = subs.some(s => s.email.toLowerCase() === email.toLowerCase());

    if (isDuplicate) {
      msgBox.className = "mt-3 text-xs p-2 rounded-none flex items-center space-x-2 bg-red-50 text-red-800";
      msgText.textContent = "Error: Email exists in list.";
      msgBox.classList.remove("hidden");
      return;
    }

    const testLead = {
      email: email,
      role: role,
      notes: notes,
      source: "Admin Quick Test Pane",
      timestamp: new Date().toISOString()
    };

    subs.push(testLead);
    saveStoredSubscribers(subs);

    // Dynamic success feedback
    msgBox.className = "mt-3 text-xs p-2 rounded-none flex items-center space-x-2 bg-emerald-50 text-emerald-800";
    msgText.textContent = "Sandbox test lead added to local database successfully!";
    msgBox.classList.remove("hidden");

    // Clear test form
    emailInput.value = "";
    notesInput.value = "";

    // Refresh Leads directory table grid
    renderLeadsTable();

    // Auto fade alert after 3 seconds
    setTimeout(() => {
      msgBox.classList.add("hidden");
    }, 4000);
  });
}

// DOWNLOAD DIRECTORY EXPORT COMPILED COMMA SEPARATED CSV FILE
function handleExportCSV() {
  const subscribers = getStoredSubscribers();
  if (subscribers.length === 0) {
    alert("There are no registered leads to export.");
    return;
  }

  const headers = ["Email", "Role", "Intent Notes", "Acquisition Source", "Registered At (UTC)"];
  
  const csvRows = subscribers.map(s => {
    // Clean text fields from newline characters or quote enclosures to avoid format breakages
    const escapedNotes = (s.notes || "").replace(/"/g, '""').replace(/\n/g, ' ');
    const escapedSource = (s.source || "").replace(/"/g, '""');
    return [
      s.email,
      s.role,
      `"${escapedNotes}"`,
      `"${escapedSource}"`,
      s.timestamp
    ].join(",");
  });

  const csvContent = [headers.join(","), ...csvRows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  
  // Assemble download event handle
  const filename = `offcut_io_waitlist_${new Date().toISOString().split('T')[0]}.csv`;
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// WIRE ACTIVE ADMIN TOOLBAR LISTENERS
function initAdminToolbarListeners() {
  // Search text debouncing input binding
  const searchInput = document.getElementById("table-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim();
      renderLeadsTable();
    });
  }

  // Filter category tabs
  const tabButtons = document.querySelectorAll("#table-filter-group button");
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const selectedFilter = btn.getAttribute("data-filter");
      currentRoleFilter = selectedFilter;

      // Assign tab highlight states
      tabButtons.forEach(b => {
        if (b.getAttribute("data-filter") === selectedFilter) {
          b.className = "filter-tab-btn px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-none transition-all cursor-pointer bg-white text-[#1A1A1A] shadow-sm";
        } else {
          b.className = "filter-tab-btn px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-none transition-all cursor-pointer text-[#1A1A1A]/50 hover:text-[#1A1A1A]";
        }
      });

      renderLeadsTable();
    });
  });

  // Local manually triggered refresh button handler
  const refreshBtn = document.getElementById("admin-refresh-btn");
  const spinner = document.getElementById("refresh-spinner-icon");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      if (spinner) spinner.classList.add("animate-spin");
      
      // Simulating database reload timeout delay
      setTimeout(() => {
        if (spinner) spinner.classList.remove("animate-spin");
        updateAllSubscribersCounters();
        renderLeadsTable();
      }, 500);
    });
  }

  // Export leads trigger binding
  const exportBtn = document.getElementById("admin-export-btn");
  if (exportBtn) {
    exportBtn.addEventListener("click", handleExportCSV);
  }
}

// INTIATE FAQ ACCORDION INTERACTIVITY
function initFaqAccordion() {
  const triggers = document.querySelectorAll(".faq-trigger-btn");
  triggers.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const targetContent = document.getElementById(targetId);
      const icon = btn.querySelector(".faq-icon");

      if (!targetContent) return;

      const isHidden = targetContent.classList.contains("hidden");

      // Highlight style or toggle
      if (isHidden) {
        targetContent.classList.remove("hidden");
        btn.classList.add("text-[#5C6255]");
        if (icon) {
          icon.style.transform = "rotate(45deg)";
        }
      } else {
        targetContent.classList.add("hidden");
        btn.classList.remove("text-[#5C6255]");
        if (icon) {
          icon.style.transform = "rotate(0deg)";
        }
      }
    });
  });
}

// BIND CORE ROUTERS AND LAYOUT INITIALIZERS
document.addEventListener("DOMContentLoaded", () => {
  // Setup standard dynamic footer copyright year
  const footerYear = document.getElementById("footer-year");
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // Setup count states
  updateAllSubscribersCounters();

  // Initialize view button click interactions
  const navLogoBtn = document.getElementById("nav-logo-btn");
  const toggleViewBtn = document.getElementById("toggle-view-btn");
  const footerAdminBtn = document.getElementById("footer-admin-btn");
  const footerAdminLink = document.getElementById("footer-admin-link-btn");
  const adminBackBtn = document.getElementById("admin-back-btn");

  if (navLogoBtn) navLogoBtn.addEventListener("click", () => handleViewTransition("home"));
  if (adminBackBtn) adminBackBtn.addEventListener("click", () => handleViewTransition("home"));
  
  if (toggleViewBtn) {
    toggleViewBtn.addEventListener("click", () => {
      const targetView = currentView === "home" ? "admin" : "home";
      handleViewTransition(targetView);
    });
  }

  if (footerAdminBtn) {
    footerAdminBtn.addEventListener("click", () => handleViewTransition("admin"));
  }
  if (footerAdminLink) {
    footerAdminLink.addEventListener("click", () => handleViewTransition("admin"));
  }

  // Handle URL Hash routing on startup
  if (window.location.hash === "#admin" || window.location.pathname.endsWith("/admin")) {
    handleViewTransition("admin");
  } else {
    handleViewTransition("home");
  }

  // Listen for back/forward events to synchronize hash navigation views
  window.addEventListener("popstate", () => {
    if (window.location.hash === "#admin") {
      handleViewTransition("admin");
    } else {
      handleViewTransition("home");
    }
  });

  // Activate core components
  initRoleSelection();
  initRegistrationForm();
  initSandboxTestBench();
  initAdminToolbarListeners();
  initFaqAccordion();

  // Instantiate standard Lucide symbols on screen on load
  lucide.createIcons();
});
