/**
 * ============================================================
 *  TRAINING DECK — 3D Holographic Exercise Simulation System
 *  Solo Leveling Gym Application
 * ============================================================
 *  Renders interactive Three.js 3D models of gym equipment
 *  alongside categorised exercise tutorials inside
 *  #page-training. Uses procedural wireframe geometry and
 *  particle effects for the holographic look.
 * ============================================================
 */

(function () {
  'use strict';

  // ── Exercise Tutorial Data ──────────────────────────────────
  const exercises = [
    {
      id: 'bench_press', name: 'Bench Press', category: 'strength', difficulty: 'B-Rank',
      icon: '🏋️', muscles: ['Chest', 'Triceps', 'Shoulders'],
      description: 'The king of upper body compound movements. Builds raw pressing power.',
      steps: [
        'Lie flat on bench, feet firmly on floor',
        'Grip bar slightly wider than shoulder width',
        'Unrack and lower bar to mid-chest with control',
        'Press explosively to full lockout',
        'Maintain tight shoulder blades throughout'
      ],
      sets: '4 × 8-12 reps',
      modelType: 'barbell'
    },
    {
      id: 'deadlift', name: 'Deadlift', category: 'strength', difficulty: 'A-Rank',
      icon: '💪', muscles: ['Back', 'Glutes', 'Hamstrings', 'Core'],
      description: 'The ultimate full-body strength builder. Lift heavy, grow strong.',
      steps: [
        'Stand with feet hip-width, bar over mid-foot',
        'Hinge at hips, grip bar just outside knees',
        'Brace core, flatten back, chest up',
        'Drive through heels, extend hips and knees simultaneously',
        'Lock out at top, reverse the motion with control'
      ],
      sets: '5 × 5 reps',
      modelType: 'barbell'
    },
    {
      id: 'squat', name: 'Barbell Squat', category: 'strength', difficulty: 'A-Rank',
      icon: '🦵', muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
      description: 'The foundation of lower body power. King of all exercises.',
      steps: [
        'Position bar on upper traps, grip wide',
        'Unrack and step back, feet shoulder-width',
        'Break at hips and knees simultaneously',
        'Descend until thighs are parallel or below',
        'Drive up powerfully through midfoot'
      ],
      sets: '4 × 6-10 reps',
      modelType: 'barbell'
    },
    {
      id: 'pullup', name: 'Pull-Ups', category: 'strength', difficulty: 'C-Rank',
      icon: '🧗', muscles: ['Lats', 'Biceps', 'Rear Delts', 'Core'],
      description: 'Master your own bodyweight. The ultimate back builder.',
      steps: [
        'Hang from bar with overhand grip, slightly wider than shoulders',
        'Retract shoulder blades and engage core',
        'Pull chest toward the bar',
        'Pause briefly at the top',
        'Lower with control to full hang'
      ],
      sets: '4 × 6-12 reps',
      modelType: 'pullupbar'
    },
    {
      id: 'pushup', name: 'Push-Ups', category: 'bodyweight', difficulty: 'E-Rank',
      icon: '👊', muscles: ['Chest', 'Triceps', 'Shoulders', 'Core'],
      description: 'The fundamental bodyweight exercise. Master this first.',
      steps: [
        'Start in plank position, hands shoulder-width apart',
        'Keep body in straight line from head to heels',
        'Lower chest to floor with elbows at 45°',
        'Push back up to full extension',
        'Maintain core tension throughout'
      ],
      sets: '3 × 20-50 reps',
      modelType: 'dumbbell'
    },
    {
      id: 'plank', name: 'Plank Hold', category: 'bodyweight', difficulty: 'E-Rank',
      icon: '🧘', muscles: ['Core', 'Shoulders', 'Glutes'],
      description: 'Build an unbreakable core. The gateway to advanced movements.',
      steps: [
        'Forearms on ground, elbows under shoulders',
        'Extend legs back, toes on floor',
        'Engage core and squeeze glutes',
        'Keep body in a straight line',
        'Hold position without sagging or piking'
      ],
      sets: '3 × 60 sec holds',
      modelType: 'dumbbell'
    },
    {
      id: 'jump_rope', name: 'Jump Rope', category: 'agility', difficulty: 'D-Rank',
      icon: '🤸', muscles: ['Calves', 'Shoulders', 'Core', 'Cardio'],
      description: 'Enhance footwork, coordination, and cardiovascular endurance.',
      steps: [
        'Hold handles at hip height, elbows close to body',
        'Use wrist rotation to spin rope, not arms',
        'Jump 1-2 inches off ground on balls of feet',
        'Land softly with slight knee bend',
        'Maintain consistent rhythm and breathing'
      ],
      sets: '5 × 2 min rounds',
      modelType: 'dumbbell'
    },
    {
      id: 'shadow_boxing', name: 'Shadow Boxing', category: 'agility', difficulty: 'C-Rank',
      icon: '🥊', muscles: ['Shoulders', 'Core', 'Cardio', 'Legs'],
      description: 'Train like a hunter. Improve speed, power, and combat readiness.',
      steps: [
        'Stand in fighting stance, hands up protecting chin',
        'Throw jab-cross combos with full hip rotation',
        'Add hooks and uppercuts with proper form',
        'Move feet constantly - circle, advance, retreat',
        'Visualize an opponent and react to openings'
      ],
      sets: '5 × 3 min rounds',
      modelType: 'dumbbell'
    },
    {
      id: 'dumbbell_curl', name: 'Dumbbell Bicep Curl', category: 'strength', difficulty: 'D-Rank',
      icon: '💪', muscles: ['Biceps', 'Forearms'],
      description: 'Isolate and build arm strength and definition.',
      steps: [
        'Stand with dumbbells at sides, palms forward',
        'Curl weights up by bending elbows',
        'Squeeze biceps at the top of the movement',
        'Lower slowly with control',
        'Keep elbows pinned to your sides'
      ],
      sets: '3 × 12-15 reps',
      modelType: 'dumbbell'
    },
    {
      id: 'running', name: '10km Endurance Run', category: 'endurance', difficulty: 'B-Rank',
      icon: '🏃', muscles: ['Quadriceps', 'Calves', 'Hamstrings', 'Cardio'],
      description: 'The daily quest standard. Build unbreakable endurance.',
      steps: [
        'Start with 5-minute warm-up jog',
        'Maintain steady pace at 70-80% max heart rate',
        'Focus on nasal breathing and cadence',
        'Keep shoulders relaxed, arms at 90°',
        'Cool down with 5-minute walk and stretching'
      ],
      sets: '1 × 10 km',
      modelType: 'dumbbell'
    }
  ];

  // ── Pretty category labels ─────────────────────────────────
  const categoryLabels = {
    strength:  '⚔️ STRENGTH',
    bodyweight: '🏋️ BODYWEIGHT',
    agility:   '⚡ AGILITY',
    endurance:  '❤️ ENDURANCE'
  };

  // Category ordering (so sections appear in a predictable order)
  const categoryOrder = ['strength', 'bodyweight', 'agility', 'endurance'];

  // ── Three.js state ──────────────────────────────────────────
  let scene, camera, renderer;
  let equipmentGroup = null;   // currently displayed model group
  let particleSystem = null;   // floating holographic particles
  let animationId = null;      // rAF handle
  let clock = null;            // THREE.Clock for timing

  // ── Helpers ─────────────────────────────────────────────────

  /**
   * Group exercises by their category, preserving category order.
   * @returns {Array<{category: string, label: string, items: Array}>}
   */
  function groupByCategory() {
    const map = {};
    exercises.forEach(function (ex) {
      if (!map[ex.category]) map[ex.category] = [];
      map[ex.category].push(ex);
    });
    return categoryOrder
      .filter(function (c) { return map[c]; })
      .map(function (c) {
        return { category: c, label: categoryLabels[c], items: map[c] };
      });
  }

  // ── Page HTML ───────────────────────────────────────────────

  function renderPageHTML() {
    var page = document.getElementById('page-training');
    if (!page) return;

    page.innerHTML =
      "<div class='page-header'>" +
        "<h2 class='page-title'>⟐ TRAINING DECK</h2>" +
        "<p class='page-subtitle'>Holographic Exercise Simulation System</p>" +
      "</div>" +
      "<div class='training-layout'>" +
        "<div class='training-sidebar' id='trainingSidebar'></div>" +
        "<div class='training-viewport' id='trainingViewport'>" +
          "<canvas id='training3dCanvas'></canvas>" +
          "<div class='viewport-overlay' id='viewportOverlay'></div>" +
        "</div>" +
      "</div>";
  }

  // ── Sidebar ─────────────────────────────────────────────────

  function renderSidebar() {
    var sidebar = document.getElementById('trainingSidebar');
    if (!sidebar) return;

    var groups = groupByCategory();
    var html = '';

    groups.forEach(function (group) {
      html += "<div class='training-category'>";
      html += "<h3 class='training-category-title'>" + group.label + "</h3>";
      group.items.forEach(function (ex) {
        html +=
          "<div class='training-item' data-exercise-id='" + ex.id + "'>" +
            "<span class='training-item-icon'>" + ex.icon + "</span>" +
            "<span class='training-item-name'>" + ex.name + "</span>" +
            "<span class='training-item-diff'>" + ex.difficulty + "</span>" +
          "</div>";
      });
      html += "</div>";
    });

    sidebar.innerHTML = html;

    // Click handlers
    var items = sidebar.querySelectorAll('.training-item');
    items.forEach(function (item) {
      item.addEventListener('click', function () {
        // Remove active from all items
        items.forEach(function (i) { i.classList.remove('active'); });
        // Set active on clicked item
        item.classList.add('active');
        // Find exercise data
        var exId = item.getAttribute('data-exercise-id');
        var exercise = exercises.find(function (e) { return e.id === exId; });
        if (exercise) {
          loadExercise(exercise);
        }
      });
    });
  }

  // ── Viewport Overlay ───────────────────────────────────────

  function updateOverlay(exercise) {
    var overlay = document.getElementById('viewportOverlay');
    if (!overlay) return;

    var muscleTags = exercise.muscles.map(function (m) {
      return "<span class='muscle-tag'>" + m + "</span>";
    }).join('');

    var stepsHtml = exercise.steps.map(function (s) {
      return '<li>' + s + '</li>';
    }).join('');

    overlay.innerHTML =
      "<h3 class='viewport-title'>" + exercise.name + "</h3>" +
      "<div class='viewport-muscles'>" + muscleTags + "</div>" +
      "<p style='font-size:.82rem;color:#7e92a8;margin-bottom:12px'>" + exercise.description + "</p>" +
      "<div class='viewport-steps'><ol>" + stepsHtml + "</ol></div>" +
      "<p class='viewport-sets'>Recommended: " + exercise.sets + "</p>";
  }

  // ── Three.js Setup ─────────────────────────────────────────

  function initThreeJS() {
    var container = document.getElementById('trainingViewport');
    var canvas    = document.getElementById('training3dCanvas');
    if (!container || !canvas) return;

    // Scene
    scene = new THREE.Scene();

    // Camera
    var w = container.clientWidth;
    var h = container.clientHeight;
    camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 2, 6);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lights
    var ambient = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambient);

    var point1 = new THREE.PointLight(0x00f0ff, 2);
    point1.position.set(5, 5, 5);
    scene.add(point1);

    var point2 = new THREE.PointLight(0xffd700, 1);
    point2.position.set(-3, 3, -3);
    scene.add(point2);

    // Grid floor
    var grid = new THREE.GridHelper(20, 20, 0x00f0ff, 0x003344);
    grid.position.y = -2;
    scene.add(grid);

    // Clock for animation timing
    clock = new THREE.Clock();
  }

  // ── Procedural 3D Models ───────────────────────────────────

  /** Shared holographic wireframe material */
  function holoMaterial() {
    return new THREE.MeshPhongMaterial({
      color: 0x00f0ff,
      wireframe: true,
      emissive: 0x003366,
      transparent: true,
      opacity: 0.85
    });
  }

  /** Build a barbell group */
  function createBarbell() {
    var group = new THREE.Group();
    var mat = holoMaterial();

    // Center bar (horizontal — rotate around Z)
    var barGeo = new THREE.CylinderGeometry(0.05, 0.05, 4, 16);
    var bar = new THREE.Mesh(barGeo, mat);
    bar.rotation.z = Math.PI / 2;
    group.add(bar);

    // Left weight plate (torus)
    var plateGeo = new THREE.TorusGeometry(0.6, 0.08, 8, 32);
    var leftPlate = new THREE.Mesh(plateGeo, mat);
    leftPlate.position.x = -1.8;
    leftPlate.rotation.y = Math.PI / 2;
    group.add(leftPlate);

    // Right weight plate
    var rightPlate = new THREE.Mesh(plateGeo, mat);
    rightPlate.position.x = 1.8;
    rightPlate.rotation.y = Math.PI / 2;
    group.add(rightPlate);

    return group;
  }

  /** Build a dumbbell group */
  function createDumbbell() {
    var group = new THREE.Group();
    var mat = holoMaterial();

    // Handle
    var handleGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 12);
    var handle = new THREE.Mesh(handleGeo, mat);
    handle.rotation.z = Math.PI / 2;
    group.add(handle);

    // Left head
    var headGeo = new THREE.SphereGeometry(0.25, 12, 12);
    var leftHead = new THREE.Mesh(headGeo, mat);
    leftHead.position.x = -0.7;
    group.add(leftHead);

    // Right head
    var rightHead = new THREE.Mesh(headGeo, mat);
    rightHead.position.x = 0.7;
    group.add(rightHead);

    return group;
  }

  /** Build a pull-up bar group */
  function createPullupBar() {
    var group = new THREE.Group();
    var mat = holoMaterial();

    // Horizontal bar at y=2
    var barGeo = new THREE.CylinderGeometry(0.04, 0.04, 3, 12);
    var bar = new THREE.Mesh(barGeo, mat);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 2;
    group.add(bar);

    // Left post
    var postGeo = new THREE.CylinderGeometry(0.05, 0.05, 4, 8);
    var leftPost = new THREE.Mesh(postGeo, mat);
    leftPost.position.set(-1.5, 0, 0);
    group.add(leftPost);

    // Right post
    var rightPost = new THREE.Mesh(postGeo, mat);
    rightPost.position.set(1.5, 0, 0);
    group.add(rightPost);

    return group;
  }

  /** Map model type string → builder function */
  var modelBuilders = {
    barbell:   createBarbell,
    dumbbell:  createDumbbell,
    pullupbar: createPullupBar
  };

  // ── Particle System ────────────────────────────────────────

  function createParticles() {
    var count = 200;
    var positions = new Float32Array(count * 3);

    for (var i = 0; i < count; i++) {
      // Random position inside a sphere of radius 5
      var theta = Math.random() * Math.PI * 2;
      var phi   = Math.acos(2 * Math.random() - 1);
      var r     = Math.random() * 5;
      positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }

    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    var material = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.03,
      transparent: true,
      opacity: 0.6
    });

    return new THREE.Points(geometry, material);
  }

  // ── Load Exercise into Viewport ────────────────────────────

  function loadExercise(exercise) {
    // Remove existing model & particles
    if (equipmentGroup) {
      scene.remove(equipmentGroup);
      equipmentGroup = null;
    }
    if (particleSystem) {
      scene.remove(particleSystem);
      particleSystem = null;
    }

    // Build new model
    var builder = modelBuilders[exercise.modelType] || createDumbbell;
    equipmentGroup = builder();
    scene.add(equipmentGroup);

    // Build particles
    particleSystem = createParticles();
    scene.add(particleSystem);

    // Update info overlay
    updateOverlay(exercise);
  }

  // ── Animation Loop ─────────────────────────────────────────

  function animate() {
    animationId = requestAnimationFrame(animate);

    // Performance: skip rendering if the training page is not visible
    var page = document.getElementById('page-training');
    if (page && !page.classList.contains('active')) return;

    var elapsed = clock.getElapsedTime();

    // Rotate & bob the equipment model
    if (equipmentGroup) {
      equipmentGroup.rotation.y += 0.005;
      equipmentGroup.position.y = Math.sin(elapsed) * 0.15;
    }

    // Slowly rotate particle system
    if (particleSystem) {
      particleSystem.rotation.y += 0.001;
      particleSystem.rotation.x += 0.0005;
    }

    renderer.render(scene, camera);
  }

  // ── Resize Handling ────────────────────────────────────────

  function onResize() {
    var container = document.getElementById('trainingViewport');
    if (!container || !camera || !renderer) return;

    var w = container.clientWidth;
    var h = container.clientHeight;

    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  // ── Initialization ─────────────────────────────────────────

  function initTraining3D() {
    // 1. Render the page structure
    renderPageHTML();

    // 2. Populate the sidebar
    renderSidebar();

    // 3. Boot Three.js
    initThreeJS();

    // 4. Select the first exercise by default
    var firstItem = document.querySelector('.training-item');
    if (firstItem) {
      firstItem.classList.add('active');
      var firstEx = exercises[0];
      if (firstEx) loadExercise(firstEx);
    }

    // 5. Start the render loop
    if (clock) animate();

    // 6. Handle window resize
    window.addEventListener('resize', onResize);
  }

  // Expose globally
  window.initTraining3D = initTraining3D;

  // Auto-init
  initTraining3D();
})();
