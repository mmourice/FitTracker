import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import { FiHome, FiPlus, FiChevronLeft, FiTrash2, FiClock, FiGrid, FiClipboard, FiActivity } from 'react-icons/fi'
import { MdOutlineFitnessCenter } from 'react-icons/md'

// Small food database and synonyms shared across the module
const FOOD_DB = {
  chicken: { calories: 165, protein: 31, carbs: 0, fat: 3.6, perUnitGrams: 100, unitName: '100 g' },
  chicken_thigh: { calories: 209, protein: 26, carbs: 0, fat: 11, perUnitGrams: 100, unitName: '100 g (thigh)' },
  rice: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, perUnitGrams: 100, unitName: '100 g' },
  // minced / ground beef (generic, medium fat)
  ground_beef: { calories: 250, protein: 26, carbs: 0, fat: 17, perUnitGrams: 100, unitName: '100 g (minced beef)' },
  banana: { calories: 89, protein: 1.1, carbs: 23, fat: 0.3, perUnitGrams: 118, unitName: 'medium' },
  oat: { calories: 389, protein: 17, carbs: 66, fat: 7, perUnitGrams: 100, unitName: '100 g' },
  egg: { calories: 155, protein: 13, carbs: 1.1, fat: 11, perUnitGrams: 50, unitName: 'large egg' },
  avocado: { calories: 160, protein: 2, carbs: 9, fat: 15, perUnitGrams: 100, unitName: '100 g' },
  apple: { calories: 52, protein: 0.3, carbs: 14, fat: 0.2, perUnitGrams: 182, unitName: 'medium' },
  bread: { calories: 265, protein: 9, carbs: 49, fat: 3.2, perUnitGrams: 30, unitName: 'slice' },
  tuna: { calories: 116, protein: 25.5, carbs: 0, fat: 0.8, perUnitGrams: 100, unitName: '100 g' },
  tuna_sandwich: { calories: 200, protein: 10, carbs: 30, fat: 8, perUnitGrams: 100, unitName: '100 g (sandwich)' },
  ground_beef_regular: { calories: 250, protein: 26, carbs: 0, fat: 17, perUnitGrams: 100, unitName: '100 g (regular minced beef)' },
  ground_beef_lean: { calories: 200, protein: 27, carbs: 0, fat: 10, perUnitGrams: 100, unitName: '100 g (lean minced beef)' },
}

const FOOD_SYNONYMS = {
  'boiled egg': 'egg',
  'boiled eggs': 'egg',
  'eggs': 'egg',
  'fried egg': 'egg',
  'large egg': 'egg',
  'chicken breast': 'chicken',
  'chicken (breast)': 'chicken',
  'grilled chicken breast': 'chicken',
  'chicken thigh': 'chicken_thigh',
  'chicken thighs': 'chicken_thigh',
  'fried chicken thigh': 'chicken_thigh',
  'fried chicken thighs': 'chicken_thigh',
  'brown rice': 'rice',
  'white rice': 'rice',
  'long grain rice': 'rice',
  'oats': 'oat',
  'rolled oats': 'oat',
  'porridge': 'oat',
  'avocado (half)': 'avocado',
  'apple (medium)': 'apple',
  'slice of bread': 'bread',
  'slice bread': 'bread',
  'tuna sandwich': 'tuna_sandwich',
  'tuna sarnie': 'tuna_sandwich',
  'tuna on bread': 'tuna_sandwich',
  'tuna': 'tuna',
  'mince beef': 'ground_beef',
  'minced beef': 'ground_beef',
  'mince': 'ground_beef',
  'minced meat': 'ground_beef',
  'beef mince': 'ground_beef',
}

  // Variant groups: map a canonical group key to specific variant keys in FOOD_DB
  const FOOD_VARIANTS = {
    ground_beef: ['ground_beef_regular', 'ground_beef_lean'],
  }

const createId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

const targetLookup = {
  'Incline Chest Press': '4 x 8-10',
  'Chest Fly (Machine)': '3 x 10-12',
  'Flat Chest Press (Machine)': '4 x 8-10',
  'Flat Chest Press (Barbell)': '4 x 6-8',
  'Cable Crossover (Low to High)': '3 x 12-15',
  'Cable Crossover (High to Low)': '3 x 12-15',
  'Incline Dumbbell Press': '4 x 8-10',
  'Lat Pulldown - wide grip': '4 x 8-10',
  'Reverse Pulldown - medium grip': '3 x 10-12',
  'Cable Seated Row': '4 x 10-12',
  'Back Extension': '3 x 12-15',
  'Lateral Raise': '4 x 12-15',
  'Overhead Press': '4 x 8-10',
}

const viewToPath = {
  home: '/',
  sessions: '/sessions',
  nutrition: '/nutrition',
  plan: '/plans',
  'create-plan': '/plans/new',
  exercises: '/exercises',
  dashboard: '/dashboard',
}

const pathToView = (path) => {
  if (path.startsWith('/plans/new')) return 'create-plan'
  if (path.startsWith('/plans')) return 'plan'
  if (path.startsWith('/exercises')) return 'exercises'
  if (path.startsWith('/nutrition')) return 'nutrition'
  if (path.startsWith('/dashboard')) return 'dashboard'
  if (path.startsWith('/sessions')) return 'sessions'
  return 'home'
}

const formatTarget = (sets, reps, name) => {
  if (sets && reps) return `${sets} x ${reps}`
  return targetLookup[name] || '3 x 10-12'
}

const buildPlanExercises = (names) =>
  names.map((name) => {
    const target = targetLookup[name] || '3 x 10-12'
    const [setsPart, repsPart] = target.split('x').map((part) => part.trim())
    return {
      name,
      sets: setsPart || '',
      reps: repsPart || '',
      target,
    }
  })

const initialCategories = [
  {
    id: 'chest',
    name: 'Chest',
    exercises: [
      'Incline Chest Press',
      'Chest Fly (Machine)',
      'Flat Chest Press (Machine)',
      'Flat Chest Press (Barbell)',
      'Cable Crossover (Low to High)',
      'Cable Crossover (High to Low)',
      'Incline Dumbbell Press',
    ],
  },
  {
    id: 'back',
    name: 'Back',
    exercises: [
      'Lat Pulldown - wide grip',
      'Reverse Pulldown - medium grip',
      'Cable Seated Row',
      'Back Extension',
      'Incline Dumbbell Press',
      'Cable Crossover (Low to High)',
      'Cable Crossover (High to Low)',
    ],
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    exercises: [
      'Lateral Raise',
      'Overhead Press',
      'Incline Dumbbell Press',
      'Reverse Pulldown - medium grip',
    ],
  },
]

const initialPlans = [
  {
    id: 'upper-a',
    name: 'Upper A',
    exercises: buildPlanExercises([
      'Incline Chest Press',
      'Chest Fly (Machine)',
      'Cable Seated Row',
      'Lateral Raise',
      'Overhead Press',
    ]),
  },
  {
    id: 'upper-b',
    name: 'Upper B',
    exercises: buildPlanExercises([
      'Flat Chest Press (Barbell)',
      'Incline Dumbbell Press',
      'Cable Crossover (Low to High)',
      'Lateral Raise',
      'Back Extension',
    ]),
  },
  {
    id: 'lower',
    name: 'Lower',
    exercises: buildPlanExercises(['Back Extension', 'Cable Seated Row', 'Lat Pulldown - wide grip']),
  },
  {
    id: 'full-body',
    name: 'Full Body',
    exercises: buildPlanExercises([
      'Incline Chest Press',
      'Cable Seated Row',
      'Lateral Raise',
      'Reverse Pulldown - medium grip',
    ]),
  },
]

const buildWeekDays = (startOnMonday = false) => {
  const today = new Date()
  const startOffset = startOnMonday ? 1 : 0
  const dayOfWeek = today.getDay()
  const diff = (dayOfWeek - startOffset + 7) % 7
  const startDate = new Date(today)
  startDate.setDate(today.getDate() - diff)

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + index)
    const label = date.toLocaleDateString('en-US', { weekday: 'short' })
    const id = date.toISOString().split('T')[0]
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()

    return {
      id,
      label,
      day: date.getDate(),
      isToday,
    }
  })
}

const buildSessionExercise = (exerciseData, targetOverride) => {
  const normalized = typeof exerciseData === 'string' ? { name: exerciseData } : exerciseData || {}
  const name = normalized.name || ''
  const target = targetOverride || normalized.target || formatTarget(normalized.sets, normalized.reps, name)
  const setCount = Math.max(2, Math.min(5, Number(normalized.sets) || Number(target.split('x')[0]) || 3))
  return {
    id: createId('session-ex'),
    name,
    target,
    sets: Array.from({ length: setCount }, (_, index) => ({
      id: createId('set'),
      label: `Set ${String(index + 1).padStart(2, '0')}`,
      weight: '',
      reps: '',
    })),
  }
}

const buildSessionSeed = (plans) =>
  plans.reduce((acc, plan) => {
    acc[plan.id] = plan.exercises.map((exercise) => buildSessionExercise(exercise))
    return acc
  }, {})

const navButtons = [
  { id: 'sessions', label: 'Sessions' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'plan', label: 'Plan' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'dashboard', label: 'Dashboard' },
]

const viewTitles = {
  sessions: 'Sessions',
  nutrition: 'Nutrition',
  plan: 'Plan',
  exercises: 'Exercises',
  dashboard: 'Dashboard',
  'create-plan': 'Add Plan',
}

function App() {
  const [view, setView] = useState(() => pathToView(window.location.pathname))
  const weekDays = useMemo(() => buildWeekDays(false), [])
  const [categories, setCategories] = useState(() =>
    initialCategories.map((category) => ({
      ...category,
      exercises: category.exercises.map((name) => ({ id: createId('exercise'), name })),
    })),
  )
  const [plans, setPlans] = useState(initialPlans)
  const [sessionPlans, setSessionPlans] = useState(buildSessionSeed(initialPlans))
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlans[0].id)
  const defaultSessionDayId = weekDays.find((day) => day.isToday)?.id || weekDays[0].id
  const [selectedSessionDay, setSelectedSessionDay] = useState(defaultSessionDayId)
  const [selectedNutritionDay, setSelectedNutritionDay] = useState(() => {
    try {
      const raw = localStorage.getItem('nutrition:selectedDay')
      return raw || defaultSessionDayId
    } catch (e) {
      return defaultSessionDayId
    }
  })
  const [exerciseModalState, setExerciseModalState] = useState({ open: false, categoryId: null })
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [planExerciseModal, setPlanExerciseModal] = useState({ open: false, planId: null })
  const [showRestTimer, setShowRestTimer] = useState(false)
  const [nutritionEntries, setNutritionEntries] = useState(() => {
    try {
      const raw = localStorage.getItem('nutrition:entries')
      return raw ? JSON.parse(raw) : {}
    } catch (e) {
      return {}
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('nutrition:entries', JSON.stringify(nutritionEntries))
    } catch (e) {
      // ignore storage errors
    }
  }, [nutritionEntries])

  useEffect(() => {
    try {
      if (selectedNutritionDay) localStorage.setItem('nutrition:selectedDay', selectedNutritionDay)
    } catch (e) {
      // ignore storage errors
    }
  }, [selectedNutritionDay])

  const navigate = useCallback((nextView) => {
    const path = viewToPath[nextView] || '/'
    if (window.location.pathname !== path) {
      window.history.pushState({ view: nextView }, '', path)
    }
    setView(nextView)
  }, [])

  useEffect(() => {
    const handlePop = () => {
      setView(pathToView(window.location.pathname))
    }

    window.addEventListener('popstate', handlePop)
    return () => window.removeEventListener('popstate', handlePop)
  }, [])

  // Ensure we start at the top of the page whenever the view changes
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    } catch (e) {
      // fallback
      window.scrollTo(0, 0)
    }
  }, [view])

  useEffect(() => {
    if (!plans.length) {
      setSelectedPlanId('')
      return
    }
    if (!plans.some((plan) => plan.id === selectedPlanId)) {
      setSelectedPlanId(plans[0].id)
    }
  }, [plans, selectedPlanId])

  const allExercises = useMemo(() => {
    const seen = new Set()
    const entries = []

    categories.forEach((category) => {
      category.exercises.forEach((exercise) => {
        if (seen.has(exercise.name)) return
        seen.add(exercise.name)
        entries.push({ categoryId: category.id, name: exercise.name })
      })
    })

    return entries
  }, [categories])

  const currentSessionExercises = sessionPlans[selectedPlanId] || []

  useEffect(() => {
    if (!exerciseModalState.open) return
    if (!categories.length) {
      setExerciseModalState({ open: false, categoryId: null })
      setCategoryModalOpen(true)
      return
    }

    const activeCategory = categories.find((category) => category.id === exerciseModalState.categoryId)
    if (!activeCategory) {
      setExerciseModalState((prev) => ({ ...prev, categoryId: categories[0].id }))
    }
  }, [categories, exerciseModalState.open, exerciseModalState.categoryId])

  const openExerciseModal = (categoryId) => {
    if (!categories.length) {
      setCategoryModalOpen(true)
      return
    }
    setExerciseModalState({ open: true, categoryId: categoryId || categories[0].id })
  }

  const handleAddCategory = ({ name }) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const categoryId = createId('category')
    setCategories((prev) => [...prev, { id: categoryId, name: trimmed, exercises: [] }])
  }

  const handleAddExercise = ({ name, categoryId, link }) => {
    const trimmed = name.trim()
    const targetCategoryId = categoryId || categories[0]?.id
    if (!trimmed || !targetCategoryId) return
    setCategories((prev) =>
      prev.map((category) =>
        category.id === targetCategoryId
          ? {
              ...category,
              exercises: [...category.exercises, { id: createId('exercise'), name: trimmed, link: link?.trim() }],
            }
          : category,
      ),
    )
  }

  const handleRemoveExercise = (categoryId, exerciseId) => {
    setCategories((prev) => {
      let removedName = ''
      const updated = prev.map((category) => {
        if (category.id !== categoryId) return category
        const exerciseToRemove = category.exercises.find((exercise) => exercise.id === exerciseId)
        removedName = exerciseToRemove?.name || ''
        return {
          ...category,
          exercises: category.exercises.filter((exercise) => exercise.id !== exerciseId),
        }
      })

      if (removedName) {
        setPlans((planList) =>
          planList.map((plan) => ({
            ...plan,
            exercises: plan.exercises.filter((exercise) => {
              const label = typeof exercise === 'string' ? exercise : exercise.name
              return label !== removedName
            }),
          })),
        )
        setSessionPlans((sessionState) => {
          const nextState = { ...sessionState }
          Object.keys(nextState).forEach((planId) => {
            nextState[planId] = nextState[planId].filter((exercise) => exercise.name !== removedName)
          })
          return nextState
        })
      }

      return updated
    })
  }

  const handleAddPlan = ({ name, exercises }) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const planId = createId('plan')
    const cleanExercises = (exercises || []).reduce((acc, exercise) => {
      const label = (exercise?.name || '').trim()
      if (!label || acc.some((item) => item.name === label)) return acc
      const target = formatTarget(exercise.sets, exercise.reps, label)
      acc.push({ name: label, sets: exercise.sets || '', reps: exercise.reps || '', target })
      return acc
    }, [])

    const newPlan = { id: planId, name: trimmed, exercises: cleanExercises }
    setPlans((prev) => [...prev, newPlan])
    setSessionPlans((prev) => ({
      ...prev,
      [planId]: cleanExercises.map((exercise) => buildSessionExercise(exercise)),
    }))
    setSelectedPlanId(planId)
    navigate('plan')
  }

  const handleDeletePlan = (planId) => {
    setPlans((prev) => prev.filter((plan) => plan.id !== planId))
    setSessionPlans((prev) => {
      const { [planId]: _removed, ...rest } = prev
      return rest
    })
  }

  const handleAddExerciseToPlan = ({ planId, exerciseName, sets, reps }) => {
    const plan = plans.find((item) => item.id === planId)
    const label = exerciseName.trim()
    if (!plan || !label) return

    if (plan.exercises.some((exercise) => (typeof exercise === 'string' ? exercise === label : exercise.name === label))) return

    const formattedTarget = formatTarget(sets, reps, label)
    const exerciseEntry = { name: label, sets, reps, target: formattedTarget }

    setPlans((prev) =>
      prev.map((item) =>
        item.id === planId
          ? {
              ...item,
              exercises: [...item.exercises, exerciseEntry],
            }
          : item,
      ),
    )

    setSessionPlans((prev) => ({
      ...prev,
      [planId]: [...(prev[planId] || []), buildSessionExercise(exerciseEntry, formattedTarget)],
    }))
  }

  const handleRemovePlanExercise = (planId, exerciseName) => {
    setPlans((prev) =>
      prev.map((plan) =>
        plan.id === planId
          ? {
              ...plan,
              exercises: plan.exercises.filter((exercise) => {
                const label = typeof exercise === 'string' ? exercise : exercise.name
                return label !== exerciseName
              }),
            }
          : plan,
      ),
    )
    setSessionPlans((prev) => ({
      ...prev,
      [planId]: (prev[planId] || []).filter((exercise) => exercise.name !== exerciseName),
    }))
  }

  const handleRemoveSessionExercise = (planId, sessionExerciseId) => {
    setSessionPlans((prev) => ({
      ...prev,
      [planId]: (prev[planId] || []).filter((exercise) => exercise.id !== sessionExerciseId),
    }))
  }

  const handleAddNutritionEntry = ({ name, grams, count, date, variant }) => {
    const trimmed = (name || '').trim()
    const per100 = { ...FOOD_DB }
    Object.keys(FOOD_SYNONYMS).forEach((s) => {
      const target = FOOD_SYNONYMS[s]
      if (per100[target] && !per100[s]) per100[s] = per100[target]
    })

    // support either grams (explicit) or count (units)
    let g = Number(grams) || 0
    const c = Number(count) || 0
    const key = (trimmed || '').toLowerCase()

  // try to find a matching base entry in per100 with some tolerant matching
    let base = per100[key]
    let matchedKey = null
    if (!base) {
      // try singular (drop trailing s)
      const singular = key.replace(/s$/i, '')
      if (singular && per100[singular]) {
        base = per100[singular]
        matchedKey = singular
      }
    }
    if (!base) {
      // try to find any per100 key that's included in the input (e.g. 'egg' in 'boiled eggs')
      const keys = Object.keys(per100)
      const lower = key
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i]
        if (lower.includes(k) || k.includes(lower)) {
          base = per100[k]
          matchedKey = k
          break
        }
      }
    }
    // fallback
    if (!base) base = { calories: 200, protein: 5, carbs: 30, fat: 8 }

    // if a variant key was explicitly provided, prefer that base
    if (variant && FOOD_DB[variant]) {
      base = FOOD_DB[variant]
      matchedKey = variant
    }

    let meta = { _unitName: base.unitName || null, _perUnitGrams: base.perUnitGrams || null, _matchedKey: matchedKey }

    if (g <= 0 && c > 0) {
      // convert units to grams using DB default perUnitGrams if available, otherwise assume 50 g/unit
      const perUnit = base.perUnitGrams || 50
      g = c * perUnit
      meta._unitCount = c
      meta._perUnitGramsUsed = perUnit
      meta._source = 'per-unit'
    } else {
      meta._source = base.perUnitGrams ? 'per-100g' : 'estimate'
    }

    if (!trimmed || g <= 0) return

    const factor = g / 100
    const entry = {
      id: createId('food'),
      name: trimmed,
      grams: g,
      macros: {
        calories: Math.round(base.calories * factor),
        protein: +(base.protein * factor).toFixed(1),
        carbs: +(base.carbs * factor).toFixed(1),
        fat: +(base.fat * factor).toFixed(1),
      },
      ...meta,
    }
    const dateKey = date || new Date().toISOString().split('T')[0]
    setNutritionEntries((prev) => ({ ...(prev || {}), [dateKey]: [...(prev[dateKey] || []), entry] }))
  }

  const handleRemoveNutritionEntry = (date, id) => {
    setNutritionEntries((prev) => ({ ...(prev || {}), [date]: (prev[date] || []).filter((e) => e.id !== id) }))
  }

  const handleRemoveSet = (planId, sessionExerciseId, setId) => {
    setSessionPlans((prev) => {
      const planExercises = prev[planId]
      if (!planExercises) return prev
      return {
        ...prev,
        [planId]: planExercises.map((exercise) =>
          exercise.id === sessionExerciseId
            ? {
                ...exercise,
                sets: exercise.sets.filter((set) => set.id !== setId),
              }
            : exercise,
        ),
      }
    })
  }

  const handleAddSet = (planId, sessionExerciseId) => {
    setSessionPlans((prev) => {
      const planExercises = prev[planId]
      if (!planExercises) return prev
      return {
        ...prev,
        [planId]: planExercises.map((exercise) =>
          exercise.id === sessionExerciseId
            ? {
                ...exercise,
                sets: [
                  ...exercise.sets,
                  {
                    id: createId('set'),
                    label: `Set ${String(exercise.sets.length + 1).padStart(2, '0')}`,
                    weight: '',
                    reps: '',
                  },
                ],
              }
            : exercise,
        ),
      }
    })
  }

  const handleSetValueChange = (planId, sessionExerciseId, setId, field, value) => {
    setSessionPlans((prev) => {
      const planExercises = prev[planId]
      if (!planExercises) return prev
      return {
        ...prev,
        [planId]: planExercises.map((exercise) =>
          exercise.id === sessionExerciseId
            ? {
                ...exercise,
                sets: exercise.sets.map((set) =>
                  set.id === setId
                    ? {
                        ...set,
                        [field]: value,
                      }
                    : set,
                ),
              }
            : exercise,
        ),
      }
    })
  }

  const renderView = () => {
    if (view === 'home') {
      return <HomeView onNavigate={navigate} />
    }

    if (view === 'exercises') {
      return (
        <ExercisesView
          categories={categories}
          onAddExercise={(categoryId) => openExerciseModal(categoryId)}
          onAddGroup={() => setCategoryModalOpen(true)}
          onRemoveExercise={handleRemoveExercise}
        />
      )
    }

    if (view === 'plan') {
      return (
        <PlanView
          plans={plans}
          onAddExercise={(planId) => setPlanExerciseModal({ open: true, planId })}
          onDeletePlan={handleDeletePlan}
          onRemoveExercise={handleRemovePlanExercise}
          onCreatePlan={() => navigate('create-plan')}
        />
      )
    }

    if (view === 'create-plan') {
      return <CreatePlanView exercises={allExercises} onSubmit={handleAddPlan} onCancel={() => navigate('plan')} />
    }

    if (view === 'dashboard') {
      return <DashboardView plans={plans} nutritionEntries={nutritionEntries} weekDays={weekDays} />
    }

    if (view === 'nutrition') {
      return (
        <NutritionView
          weekDays={weekDays}
          selectedDay={selectedNutritionDay}
          onSelectDay={setSelectedNutritionDay}
          entries={nutritionEntries}
          onAddEntry={handleAddNutritionEntry}
          onRemoveEntry={handleRemoveNutritionEntry}
        />
      )
    }

    return (
      <SessionsView
        weekDays={weekDays}
        selectedDay={selectedSessionDay}
        onSelectDay={setSelectedSessionDay}
        plans={plans}
        selectedPlanId={selectedPlanId}
        onSelectPlan={setSelectedPlanId}
        exercises={currentSessionExercises}
        onAddSet={handleAddSet}
        onChangeSetValue={handleSetValueChange}
        onRemoveExercise={handleRemoveSessionExercise}
        onRemoveSet={handleRemoveSet}
        onOpenTimer={() => setShowRestTimer(true)}
      />
    )
  }

  const selectedExerciseCategoryId = exerciseModalState.categoryId || categories[0]?.id || ''
  const activePlanForModal = planExerciseModal.open ? plans.find((plan) => plan.id === planExerciseModal.planId) : null

  return (
    <div className="app-shell">
      {view !== 'home' && (
        <TopBar
          title={viewTitles[view] || 'Sessions'}
          showBack={view === 'create-plan'}
          onHome={() => navigate('home')}
          onBack={() => navigate('plan')}
          onPrimaryAction={
            view === 'exercises'
              ? () => openExerciseModal()
              : view === 'plan'
                ? () => navigate('create-plan')
                : undefined
          }
        />
      )}

      <div className="view-frame">{renderView()}</div>

      <BottomNav currentView={view} onNavigate={navigate} />

      {exerciseModalState.open && categories.length > 0 && (
        <AddExerciseModal
          categories={categories}
          categoryId={selectedExerciseCategoryId}
          onClose={() => setExerciseModalState({ open: false, categoryId: null })}
          onSubmit={handleAddExercise}
        />
      )}

      {categoryModalOpen && <AddCategoryModal onClose={() => setCategoryModalOpen(false)} onSubmit={handleAddCategory} />}

      {activePlanForModal ? (
        <PlanExerciseModal
          title={`Add to ${activePlanForModal.name}`}
          exercises={allExercises}
          onClose={() => setPlanExerciseModal({ open: false, planId: null })}
          onSubmit={({ exerciseName, sets, reps }) =>
            handleAddExerciseToPlan({ planId: activePlanForModal.id, exerciseName, sets, reps })
          }
        />
      ) : null}

      {showRestTimer && <RestTimerModal onClose={() => setShowRestTimer(false)} />}
    </div>
  )
}

function TopBar({ title, onHome, onPrimaryAction, showBack, onBack }) {
  return (
    <header className="top-bar">
      <button className="icon-button" onClick={showBack ? onBack : onHome} aria-label={showBack ? 'Go back' : 'Go home'}>
  {showBack ? <FiChevronLeft /> : <FiHome />}
      </button>
      <h1>{title}</h1>
      {onPrimaryAction ? (
        <button className="icon-button plain" onClick={onPrimaryAction} aria-label="Add">
          <FiPlus />
        </button>
      ) : (
        <span className="icon-placeholder" />
      )}
    </header>
  )
}

function HomeView({ onNavigate }) {
  return (
    <main className="home-view">
      <div className="hero">
        <div className="hero-content">
          <p className="eyebrow">Fitness & Nutrition</p>
          <h1>Get ready<span>…</span> get fit</h1>
        </div>
      </div>
      <div className="home-actions">
        {navButtons.map((button) => (
          <button key={button.id} className="home-button" onClick={() => onNavigate(button.id)}>
            {button.label.toUpperCase()}
          </button>
        ))}
      </div>
    </main>
  )
}

function ExercisesView({ categories, onAddExercise, onAddGroup, onRemoveExercise }) {
  return (
    <section className="panel stack-md exercises-panel">
      <div className="panel-copy-row">
        <p className="panel-copy">Tap + to add exercises inside a group. Create a new muscle group when you need it.</p>
        {onAddGroup ? (
          <button className="outline-button" type="button" onClick={onAddGroup}>
            New Group
          </button>
        ) : null}
      </div>
      {categories.length ? (
        categories.map((category) => (
          <article className="category" key={category.id}>
            <div className="category-heading">
              <h2>{category.name}</h2>
              <button className="link-button icon" onClick={() => onAddExercise(category.id)}>
                <FiPlus />
              </button>
            </div>
            <div className="chip-grid">
              {category.exercises.length ? (
                category.exercises.map((exercise) => (
                  <button className="chip" key={exercise.id} onClick={() => onRemoveExercise(category.id, exercise.id)}>
                    {exercise.name}
                    <span aria-hidden="true">×</span>
                  </button>
                ))
              ) : (
                <p className="empty-copy">No exercises yet. Add your first one.</p>
              )}
            </div>
          </article>
        ))
      ) : (
        <article className="category">
          <p className="empty-copy">Start by creating your first muscle group.</p>
        </article>
      )}
    </section>
  )
}

function PlanView({ plans, onAddExercise, onDeletePlan, onRemoveExercise, onCreatePlan }) {
  return (
    <section className="panel stack-md">
      <div className="plan-toolbar">
        <p>Organize and reuse your favorite training splits.</p>
        <button className="outline-button" onClick={onCreatePlan}>
          New Plan
        </button>
      </div>
      {plans.map((plan) => (
        <article className="plan-card" key={plan.id}>
          <header>
            <div>
              <h2>{plan.name}</h2>
              <button className="link-button" onClick={() => onAddExercise(plan.id)}>
                Add Exercise
              </button>
            </div>
            <button className="icon-button" onClick={() => onDeletePlan(plan.id)} aria-label={`Delete ${plan.name}`}>
              <FiTrash2 />
            </button>
          </header>
          <div className="chip-grid plan-chip-grid">
            {plan.exercises.length ? (
              plan.exercises.map((exercise) => {
                const label = typeof exercise === 'string' ? exercise : exercise.name
                const target = typeof exercise === 'string' ? formatTarget(null, null, exercise) : exercise.target
                return (
                  <button className="chip plan-chip" key={`${plan.id}-${label}`} onClick={() => onRemoveExercise(plan.id, label)}>
                    <span className="plan-chip-title">{label}</span>
                    {target ? <span className="plan-chip-meta">{target}</span> : null}
                    <span aria-hidden="true">×</span>
                  </button>
                )
              })
            ) : (
              <p className="empty-copy">No exercises yet. Add one to get started.</p>
            )}
          </div>
        </article>
      ))}
    </section>
  )
}

function CreatePlanView({ exercises, onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [selectedExercises, setSelectedExercises] = useState([])
  const [showModal, setShowModal] = useState(false)

  const handleAddExercise = ({ exerciseName, sets, reps }) => {
    const label = exerciseName.trim()
    if (!label) return
    setSelectedExercises((prev) => {
      if (prev.some((exercise) => exercise.name === label)) return prev
      return [...prev, { name: label, sets, reps, target: formatTarget(sets, reps, label) }]
    })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onSubmit({ name, exercises: selectedExercises })
    setName('')
    setSelectedExercises([])
  }

  return (
    <form className="panel plan-form" onSubmit={handleSubmit}>
      <label className="form-field">
        <span>Plan Name</span>
        <input type="text" placeholder="Add your plan name" value={name} onChange={(event) => setName(event.target.value)} />
      </label>
          <div className="form-field">
        <div className="form-row plan-draft-header">
          <span>Exercises</span>
          <button type="button" className="link-button icon" onClick={() => setShowModal(true)}>
            <FiPlus />
          </button>
        </div>
        <div className="chip-grid plan-chip-row">
          {selectedExercises.length ? (
            selectedExercises.map((exercise) => (
              <button
                className="chip plan-chip"
                type="button"
                key={exercise.name}
                onClick={() => setSelectedExercises((prev) => prev.filter((item) => item.name !== exercise.name))}
              >
                <span className="chip-title">{exercise.name}</span>
                {exercise.target ? <span className="chip-meta">{exercise.target}</span> : null}
                <span aria-hidden="true">×</span>
              </button>
            ))
          ) : (
            <p className="empty-copy">No exercises yet. Tap + to add one.</p>
          )}
        </div>
      </div>
      <div className="plan-form-actions column">
        <button type="button" className="ghost-button full-width" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="primary-button full-width" disabled={!name.trim()}>
          Add
        </button>
      </div>

      {showModal && (
        <PlanExerciseModal
          title="Add Exercise"
          exercises={exercises}
          onClose={() => setShowModal(false)}
          onSubmit={({ exerciseName, sets, reps }) => handleAddExercise({ exerciseName, sets, reps })}
        />
      )}
    </form>
  )
}

function SessionsView({
  weekDays,
  selectedDay,
  onSelectDay,
  plans,
  selectedPlanId,
  onSelectPlan,
  exercises,
  onAddSet,
  onChangeSetValue,
  onRemoveExercise,
  onRemoveSet,
  onOpenTimer,
}) {
  return (
    <section className="panel stack-md sessions-panel">
      <div className="sessions-chip-group">
        <div className="day-strip">
          {weekDays.map((day) => (
            <button key={day.id} className={`day-chip ${selectedDay === day.id ? 'active' : ''}`} onClick={() => onSelectDay(day.id)}>
              <span>{day.label}</span>
              <strong>{day.day}</strong>
            </button>
          ))}
        </div>
      </div>
      <div className="sessions-chip-group tab-group">
        <div className="tab-strip">
          {plans.map((plan) => (
            <button key={plan.id} className={`tab ${selectedPlanId === plan.id ? 'active' : ''}`} onClick={() => onSelectPlan(plan.id)}>
              {plan.name}
            </button>
          ))}
        </div>
      </div>
      <div className="section-header sessions-header">
        <div>
          <p className="eyebrow">Today&apos;s focus</p>
          <h2>Exercises</h2>
        </div>
        <button className="icon-button timer-button" onClick={onOpenTimer} aria-label="Open rest timer">
          <FiClock />
        </button>
      </div>
      <div className="session-exercises">
        {exercises.length ? (
          exercises.map((exercise) => (
            <article className="session-card" key={exercise.id}>
              <header>
                <div>
                  <h3>{exercise.name}</h3>
                  <p>{exercise.target}</p>
                </div>
                <div className="session-card-actions">
                  <button className="link-button add-set" onClick={() => onAddSet(selectedPlanId, exercise.id)}>
                    Add Set
                  </button>
                  {onRemoveExercise ? (
                    <button className="icon-button plain danger" aria-label={`Remove ${exercise.name}`} onClick={() => onRemoveExercise(selectedPlanId, exercise.id)}>
                      <FiTrash2 />
                    </button>
                  ) : null}
                </div>
              </header>
              <div className="set-grid">
                {exercise.sets.map((set) => (
                  <div className="set-row" key={set.id}>
                    <div className="set-label-row">
                      <span className="set-label">{set.label}</span>
                      <button
                        type="button"
                        className="remove-set-inline"
                        aria-label={`Remove ${set.label}`}
                        onClick={() => onRemoveSet(selectedPlanId, exercise.id, set.id)}
                      >
                        ×
                      </button>
                    </div>
                    <label className="pill-input">
                      <input
                        type="number"
                        value={set.weight}
                        inputMode="decimal"
                        onChange={(event) => onChangeSetValue(selectedPlanId, exercise.id, set.id, 'weight', event.target.value)}
                      />
                      <span className="unit">kg</span>
                    </label>
                    <label className="pill-input">
                      <input
                        type="number"
                        value={set.reps}
                        inputMode="numeric"
                        onChange={(event) => onChangeSetValue(selectedPlanId, exercise.id, set.id, 'reps', event.target.value)}
                      />
                      <span className="unit">Reps</span>
                    </label>
                  </div>
                ))}
              </div>
            </article>
          ))
        ) : (
          <p className="empty-copy">This plan has no exercises yet.</p>
        )}
      </div>
      <button className="primary-button full-width">End Session</button>
    </section>
  )
}

function DashboardView({ plans }) {
  const totalExercises = plans.reduce((sum, plan) => sum + plan.exercises.length, 0)
  // nutrition props may be injected via parent
  const nutritionEntries = arguments[0].nutritionEntries || {}
  const weekDays = arguments[0].weekDays || []
  const todayId = weekDays.find((d) => d.isToday)?.id || new Date().toISOString().split('T')[0]
  const todays = (nutritionEntries[todayId] || [])
  const totals = todays.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.macros?.calories || 0),
      protein: +(acc.protein + (e.macros?.protein || 0)).toFixed(1),
      carbs: +(acc.carbs + (e.macros?.carbs || 0)).toFixed(1),
      fat: +(acc.fat + (e.macros?.fat || 0)).toFixed(1),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )

  // simple daily goal for visualizing progress (could be user-configurable later)
  const dailyCalorieGoal = 2000
  const calorieProgress = Math.min(1, totals.calories / dailyCalorieGoal)

  return (
    <section className="panel dashboard">
      <div className="dashboard-header">
        <h2>Overview</h2>
        <div className="dashboard-actions">
          <button className="link-button">Export</button>
          <button className="link-button">Settings</button>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-row">
            <FiActivity />
            <div>
              <span className="stat-label">Active Plans</span>
              <strong className="stat-value">{plans.length}</strong>
            </div>
          </div>
          <p className="stat-sub">Splits ready to go</p>
        </div>

        <div className="stat-card">
          <div className="stat-row">
            <FiGrid />
            <div>
              <span className="stat-label">Tracked Moves</span>
              <strong className="stat-value">{totalExercises}</strong>
            </div>
          </div>
          <p className="stat-sub">Total moves across plans</p>
        </div>

        <div className="stat-card nutrition-card">
          <div className="stat-row">
            <div>
              <span className="stat-label">Nutrition Today</span>
              <strong className="stat-value">{totals.calories} kcal</strong>
            </div>
          </div>
          <div className="progress">
            <div className="progress-bar" style={{width: `${calorieProgress * 100}%`}} />
          </div>
          <p className="stat-sub">{totals.protein}g P • {totals.carbs}g C • {totals.fat}g F</p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Consistency</span>
          <strong className="stat-value">5 days</strong>
          <p className="stat-sub">Streak this week</p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Next Session</span>
          <strong className="stat-value">Upper A</strong>
          <p className="stat-sub">Scheduled for Wed 24</p>
        </div>
      </div>

      <div className="foods-panel">
        <h3>Foods logged today</h3>
        {todays.length ? (
          <div className="foods-list">
            {todays.map((e) => (
              <div className="food-row" key={e.id}>
                <div>
                  <strong>{e.name}</strong>
                  <div className="food-meta">{e.grams} g • {e.macros.calories} kcal</div>
                </div>
                <div className="food-macros">{e.macros.protein}g P • {e.macros.carbs}g C • {e.macros.fat}g F</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-copy">No food logged today.</p>
        )}
      </div>
    </section>
  )
}

function BottomNav({ currentView, onNavigate }) {
  const items = [
    { id: 'home', label: 'Home' },
    { id: 'sessions', label: 'Sessions', icon: FiClock },
    { id: 'plan', label: 'Plan', icon: FiClipboard },
    { id: 'exercises', label: 'Exercises', icon: MdOutlineFitnessCenter },
    { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
  ]

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button key={item.id} className={currentView === item.id ? 'active' : ''} onClick={() => onNavigate(item.id)}>
          {item.icon ? (
            <item.icon />
          ) : (
            <FiHome />
          )}
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

function NutritionView({ weekDays, selectedDay, onSelectDay, entries, onAddEntry, onRemoveEntry }) {
  const [name, setName] = useState('')
  const [grams, setGrams] = useState('')
  const [mode, setMode] = useState('grams')
  const [count, setCount] = useState('')
  const [selectedVariant, setSelectedVariant] = useState(null)

  const dateKey = selectedDay || new Date().toISOString().split('T')[0]
  const list = (entries && entries[dateKey]) || []

  const humanize = (s) => (s || '').replace(/_|-/g, ' ')

  const suggestions = useMemo(() => {
    const q = (name || '').trim().toLowerCase()
    if (!q) return []
    const seen = new Set()
    const candidates = []

    // canonical names
    Object.keys(FOOD_DB).forEach((k) => {
      const label = humanize(k)
      if (label.toLowerCase().includes(q) || k.includes(q)) {
        if (!seen.has(k)) {
          seen.add(k)
          candidates.push({ key: k, label })
        }
      }
    })

    // synonyms (show user-friendly synonym text)
    Object.keys(FOOD_SYNONYMS).forEach((syn) => {
      const target = FOOD_SYNONYMS[syn]
      if (syn.includes(q) || syn.toLowerCase().includes(q) || target.includes(q)) {
        if (!seen.has(target)) {
          seen.add(target)
          candidates.push({ key: target, label: syn })
        }
      }
    })

    // fallback: allow substring matches across canonical keys
    if (!candidates.length) {
      Object.keys(FOOD_DB).forEach((k) => {
        const label = humanize(k)
        if (label.toLowerCase().includes(q) || k.includes(q)) {
          if (!seen.has(k)) {
            seen.add(k)
            candidates.push({ key: k, label })
          }
        }
      })
    }

    return candidates.slice(0, 8)
  }, [name])

  const preview = useMemo(() => {
    const trimmed = (name || '').trim()
    if (!trimmed) return null
    const per100 = { ...FOOD_DB }
    Object.keys(FOOD_SYNONYMS).forEach((s) => {
      const target = FOOD_SYNONYMS[s]
      if (per100[target] && !per100[s]) per100[s] = per100[target]
    })

    let g = mode === 'grams' ? Number(grams) || 0 : 0
    const c = Number(count) || 0
    const key = (trimmed || '').toLowerCase()

  let base = per100[key]
    let matchedKey = null
    if (!base) {
      const singular = key.replace(/s$/i, '')
      if (singular && per100[singular]) {
        base = per100[singular]
        matchedKey = singular
      }
    }
    if (!base) {
      const keys = Object.keys(per100)
      const lower = key
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i]
        if (lower.includes(k) || k.includes(lower)) {
          base = per100[k]
          matchedKey = k
          break
        }
      }
    }
    // if the matchedKey has variants and a selectedVariant is provided, use that
    if (matchedKey && FOOD_VARIANTS[matchedKey] && selectedVariant) {
      base = FOOD_DB[selectedVariant] || base
      // annotate meta to include variant
      matchedKey = matchedKey
    }
    if (!base) base = { calories: 200, protein: 5, carbs: 30, fat: 8 }

    let meta = { _unitName: base.unitName || null, _perUnitGrams: base.perUnitGrams || null, _matchedKey: matchedKey }

    if (g <= 0 && c > 0) {
      const perUnit = base.perUnitGrams || 50
      g = c * perUnit
      meta._unitCount = c
      meta._perUnitGramsUsed = perUnit
      meta._source = 'per-unit'
    } else {
      meta._source = base.perUnitGrams ? 'per-100g' : 'estimate'
    }

    if (!g || g <= 0) return null

    const factor = g / 100
    const macros = {
      calories: Math.round(base.calories * factor),
      protein: +(base.protein * factor).toFixed(1),
      carbs: +(base.carbs * factor).toFixed(1),
      fat: +(base.fat * factor).toFixed(1),
    }

    return { grams: g, macros, meta }
  }, [name, grams, count, mode, selectedVariant])

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = (name || '').trim()
    if (!trimmed) return
    if (mode === 'grams') {
      const g = Number(grams) || 0
      if (g <= 0) return
      onAddEntry({ name: trimmed, grams: g, date: dateKey, variant: selectedVariant })
    } else {
      const c = Number(count) || 0
      if (c <= 0) return
      // pass the count and let the handler convert units -> grams using DB defaults
      onAddEntry({ name: trimmed, count: c, date: dateKey, variant: selectedVariant })
    }
    setName('')
    setGrams('')
    setCount('')
    setSelectedVariant(null)
  }

  return (
    <section className="panel stack-md">
      <div className="sessions-chip-group">
        <div className="day-strip">
          {weekDays.map((day) => (
            <button key={day.id} className={`day-chip ${selectedDay === day.id ? 'active' : ''}`} onClick={() => onSelectDay(day.id)}>
              <span>{day.label}</span>
              <strong>{day.day}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="panel-copy-row">
        <p className="panel-copy">Log what you ate and how many grams — macros are estimated.</p>
      </div>

      <form className="modal-form stack-sm" onSubmit={handleSubmit}>
        <input placeholder="Food (e.g. chicken)" value={name} onChange={(e) => setName(e.target.value)} />
            {suggestions.length ? (
              <div className="autocomplete" style={{border: '1px solid rgba(255,255,255,0.06)', marginTop: 6, borderRadius: 6, overflow: 'hidden'}}>
                    {suggestions.map((s) => (
                      <button
                        type="button"
                        key={s.key + s.label}
                        className="link-button"
                        onClick={() => { setName(s.label); setGrams(''); setCount(''); setSelectedVariant(FOOD_VARIANTS[s.key]?.[0] || null); }}
                      >
                        {s.label}
                      </button>
                    ))}
              </div>
            ) : null}
        <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}}>
          <label style={{display: 'flex', gap: '0.25rem', alignItems: 'center'}}>
            <input type="radio" name="mode" value="grams" checked={mode === 'grams'} onChange={() => setMode('grams')} /> Grams
          </label>
          <label style={{display: 'flex', gap: '0.25rem', alignItems: 'center'}}>
            <input type="radio" name="mode" value="units" checked={mode === 'units'} onChange={() => setMode('units')} /> Units
          </label>
        </div>
        {mode === 'grams' ? (
          <input placeholder="Grams" type="number" value={grams} onChange={(e) => setGrams(e.target.value)} />
        ) : (
          <input placeholder="Count (e.g. 2)" type="number" value={count} onChange={(e) => setCount(e.target.value)} />
        )}
        {preview ? (
          <div className="nutrition-preview">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <strong>{preview.grams} g</strong>
              <strong>{preview.macros.calories} kcal</strong>
            </div>
            <div style={{fontSize: '0.9rem', color: 'rgba(255,255,255,0.9)'}}>
              Protein: {preview.macros.protein}g • Carbs: {preview.macros.carbs}g • Fat: {preview.macros.fat}g
            </div>
            {preview.meta && preview.meta._unitCount ? (
              <small style={{color: 'rgba(255,255,255,0.6)'}}>Using {preview.meta._unitCount} × {preview.meta._unitName || `${preview.meta._perUnitGramsUsed || 50}g`} = {preview.grams}g</small>
            ) : null}
            {preview.meta && preview.meta._matchedKey ? (
              <small style={{color: 'rgba(255,255,255,0.6)', display: 'block'}}>Matched: {preview.meta._matchedKey}</small>
            ) : null}
          </div>
        ) : null}
        {preview && preview.meta && preview.meta._matchedKey && FOOD_VARIANTS[preview.meta._matchedKey] ? (
          <div className="variant-row">
            <div style={{fontSize: '0.9rem', marginBottom: 6}}>Variant:</div>
            <div className="variant-options">
              {FOOD_VARIANTS[preview.meta._matchedKey].map((vk) => {
                const current = selectedVariant || FOOD_VARIANTS[preview.meta._matchedKey][0]
                return (
                  <label key={vk} style={{display: 'flex', gap: '0.25rem', alignItems: 'center'}}>
                    <input type="radio" name="variant" value={vk} checked={current === vk} onChange={() => setSelectedVariant(vk)} />
                    {vk.replace(/_/g, ' ')}
                  </label>
                )
              })}
            </div>
          </div>
        ) : null}
        <button className="primary-button" type="submit" disabled={!name.trim() || (mode === 'grams' ? !grams : !count)}>Add</button>
      </form>

        <div className="food-list">
          {list.length ? (
            list.map((item) => (
              <div key={item.id} className="food-row">
                <div className="food-left">
                  <strong style={{marginBottom: 4}}>{item.name} — {item.grams}g</strong>
                  <div className="food-meta">
                    Protein: {item.macros.protein}g • Carbs: {item.macros.carbs}g • Fat: {item.macros.fat}g
                  </div>
                  {item._unitCount ? (
                    <small style={{color: 'rgba(255,255,255,0.6)'}}>Using {item._unitCount} × {item._unitName || `${item._perUnitGramsUsed || 50}g`} = {item.grams}g</small>
                  ) : null}
                  {item._matchedKey ? <small style={{color: 'rgba(255,255,255,0.6)'}}>Matched: {item._matchedKey}</small> : null}
                </div>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem'}}>
                  <strong className="food-macros">{item.macros.calories} kcal</strong>
                  <button className="link-button remove-food-button" onClick={() => onRemoveEntry(dateKey, item.id)}>Remove</button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-copy">No food logged for this day.</p>
          )}
        </div>
    </section>
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal">
      <div className="modal-card">
        <header>
          <h3>{title}</h3>
          <button className="icon-button plain" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

function AddExerciseModal({ categories, categoryId, onSubmit, onClose }) {
  const [name, setName] = useState('')
  const [link, setLink] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState(categoryId || categories[0]?.id || '')

  useEffect(() => {
    setName('')
    setLink('')
    setSelectedCategoryId(categoryId || categories[0]?.id || '')
  }, [categoryId, categories])

  if (!categories.length) {
    return (
      <Modal title="Add Exercise" onClose={onClose}>
        <p className="empty-copy">Add a muscle group first.</p>
      </Modal>
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!name.trim() || !selectedCategoryId) return
    onSubmit({ name, categoryId: selectedCategoryId, link })
    setName('')
    setLink('')
    onClose()
  }

  return (
    <Modal title="Add Exercise" onClose={onClose}>
      <form className="modal-form stack-sm" onSubmit={handleSubmit}>
        <select value={selectedCategoryId} onChange={(event) => setSelectedCategoryId(event.target.value)}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input type="text" placeholder="Exercise" value={name} onChange={(event) => setName(event.target.value)} />
        <input type="url" placeholder="Helpful link (optional)" value={link} onChange={(event) => setLink(event.target.value)} />
        <button className="primary-button" type="submit">
          Add
        </button>
      </form>
    </Modal>
  )
}

function AddCategoryModal({ onSubmit, onClose }) {
  const [name, setName] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({ name })
    setName('')
    onClose()
  }

  return (
    <Modal title="Add Muscle Group" onClose={onClose}>
      <form className="modal-form stack-sm" onSubmit={handleSubmit}>
        <input type="text" placeholder="Group name (e.g. Legs, Cardio)" value={name} onChange={(event) => setName(event.target.value)} />
        <button className="primary-button" type="submit" disabled={!name.trim()}>
          Save
        </button>
      </form>
    </Modal>
  )
}

function PlanExerciseModal({ title, exercises, onSubmit, onClose, primaryLabel = 'Add' }) {
  const [exerciseName, setExerciseName] = useState(exercises[0]?.name || '')
  const [sets, setSets] = useState('4')
  const [reps, setReps] = useState('10')

  useEffect(() => {
    if (exercises.length && !exerciseName) {
      setExerciseName(exercises[0].name)
    }
  }, [exercises, exerciseName])

  useEffect(() => {
    if (!exerciseName) return
    const defaultTarget = targetLookup[exerciseName]
    if (defaultTarget) {
      const [setsPart, repsPart] = defaultTarget.split('x').map((part) => part.trim())
      setSets(setsPart || '3')
      setReps(repsPart || '10')
      return
    }
    setSets((prev) => prev || '3')
    setReps((prev) => prev || '10')
  }, [exerciseName])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!exerciseName.trim()) return
    onSubmit({ exerciseName, sets: sets || '3', reps: reps || '10' })
    if (onClose) onClose()
  }

  return (
    <Modal title={title} onClose={onClose}>
      {exercises.length ? (
        <form className="modal-form stack-sm" onSubmit={handleSubmit}>
          <select value={exerciseName} onChange={(event) => setExerciseName(event.target.value)}>
            {exercises.map((exercise) => (
              <option key={`${exercise.categoryId}-${exercise.name}`} value={exercise.name}>
                {exercise.name}
              </option>
            ))}
          </select>
          <div className="input-row">
            <input type="number" placeholder="Sets" value={sets} onChange={(event) => setSets(event.target.value)} />
            <input type="text" placeholder="Reps" value={reps} onChange={(event) => setReps(event.target.value)} />
          </div>
          <button className="primary-button" type="submit">
            {primaryLabel}
          </button>
        </form>
      ) : (
        <p className="empty-copy">Add an exercise to your library first.</p>
      )}
    </Modal>
  )
}

function RestTimerModal({ onClose }) {
  const [duration, setDuration] = useState(90)
  const [timeLeft, setTimeLeft] = useState(90)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running) return undefined
    const tick = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          setRunning(false)
          return 0
        }
        return previous - 1
      })
    }, 1000)
    return () => clearInterval(tick)
  }, [running])

  const adjustTime = (delta) => {
    setDuration((prev) => Math.max(30, prev + delta))
    setTimeLeft((prev) => Math.max(0, prev + delta))
  }

  const formatTime = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
    const secs = String(seconds % 60).padStart(2, '0')
    return `${mins}:${secs}`
  }

  const progress = timeLeft / duration

  return (
    <Modal title="Rest Time" onClose={onClose}>
      <div className="timer">
        <div className="timer-ring" style={{ background: `conic-gradient(var(--accent) ${progress * 360}deg, rgba(255,255,255,0.15) ${progress * 360}deg)` }}>
          <div className="timer-value">{formatTime(timeLeft)}</div>
        </div>
        <div className="timer-controls">
          <button className="ghost-button" type="button" onClick={() => adjustTime(-30)}>
            -30
          </button>
          <button className="primary-button" type="button" onClick={() => setRunning((prev) => !prev)}>
            {running ? 'Pause' : 'Resume'}
          </button>
          <button className="ghost-button" type="button" onClick={() => adjustTime(30)}>
            +30
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default App
