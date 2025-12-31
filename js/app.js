class CalorieTracker {
    constructor(){
        this._calorieLimit = Storage.getCalorieLimit();
        this._totalCalories = Storage.getTotalCalories();
        this._meals = Storage.getMeals();
        this._workouts = Storage.getWorkouts();

        this._displayCalorieLimit();
        this._displayCaloriesTotal();
        this._displayCaloriesBurned();
        this._displayCaloriesConsumed();
        this._displayCaloriesRemaining();
        this._displayCaloriesProgress();
    }

    // global functions
    addMeal(meal){
        this._meals.push(meal);
        this._totalCalories += meal.calories;
        Storage.updateTotalCalories(this._totalCalories);
        Storage.saveMeal(meal)
        this._displayNewMeal(meal);
        this._render();
    }

    addWorkout(workout){
        this._workouts.push(workout);
        this._totalCalories -= workout.calories;
        Storage.updateTotalCalories(this._totalCalories);
        Storage.saveWorkout(workout)
        this._displayNewWorkout(workout);
        this._render();
    }

    removeMeal(id){
        const index = this._meals.findIndex((meal) => meal.id === id)
        if (index !== -1){
            const meal = this._meals[index]
            this._totalCalories -= meal.calories
            Storage.updateTotalCalories(this._totalCalories)
            this._meals.splice(index, 1)
            Storage.removeMeal(id)
            this._render();
        }
    }

    removeWorkout(id){
        const index = this._workouts.findIndex((workout) => workout.id === id)
        if (index !== -1){
            const workout = this._workouts[index]
            this._totalCalories += workout.calories
            Storage.updateTotalCalories(this._totalCalories)
            this._workouts.splice(index, 1)
            Storage.removeWorkout(id)
            this._render();
        }
    }

    reset() {
        this._totalCalories = 0;
        this._meals = [];
        this._workouts = [];
        Storage.clearAll();
        this._render();
    
    }

    setDailyLimit(calorieLimit){
        this._calorieLimit = calorieLimit;
        this._displayCalorieLimit();
        Storage.setCalorieLimit(calorieLimit)
        this._render();
    }

    loadItems() {
        this._meals.forEach((meal) => this._displayNewMeal(meal))
        this._workouts.forEach((workout) => this._displayNewWorkout(workout))
    }

    // private functions
    _displayCaloriesTotal(){
        const totalCalElement = document.getElementById('calories-total');
        totalCalElement.innerHTML = this._totalCalories;
    }

    _displayCalorieLimit(){
        const calLimitElement = document.getElementById('calories-limit');
        calLimitElement.innerHTML = this._calorieLimit;
    }

    _displayCaloriesConsumed(){
        const calConsumeElement = document.getElementById('calories-consumed');
        const consumed = this._meals.reduce((acc, meal) => acc + meal.calories, 0)
        calConsumeElement.innerHTML = consumed;
    }

    _displayCaloriesBurned(){
        const calBurnedElement = document.getElementById('calories-burned');
        const burned = this._workouts.reduce((acc, workout) => acc + workout.calories, 0)
        calBurnedElement.innerHTML = burned;
    }

    _displayCaloriesRemaining(){
        const calRemainingElement = document.getElementById('calories-remaining');
        const remaining = this._calorieLimit - this._totalCalories
        calRemainingElement.innerHTML = remaining;

        const background = calRemainingElement.parentElement.parentElement
        const calProgressElement = document.getElementById('calorie-progress');
        this._overCalorieLimit(remaining, background, calProgressElement);
    }

    _displayCaloriesProgress(){
        const calProgressElement = document.getElementById('calorie-progress');
        const percentage = (this._totalCalories / this._calorieLimit) * 100;
        const width = Math.min(percentage, 100)
        calProgressElement.style.width = `${width}%`
    }

    _displayNewMeal(meal){
        const mealsElement = document.getElementById('meal-items');
        const mealElement = document.createElement('div');
        const dark = document.body.classList.contains('bg-dark');
        mealElement.classList.add('card','my-2');
        if (dark) {
            mealElement.classList.add('bg-secondary', 'text-light')
        } else {
            mealElement.classList.add('bg-light')
        }
        mealElement.setAttribute('data-id', meal.id)
        mealElement.innerHTML = `
            <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                    <h4 class="mx-1">${meal.name}</h4>
                    <div
                    class="fs-1 bg-primary text-white text-center rounded-2 px-2 px-sm-5 border border-light"
                    >
                    ${meal.calories}
                    </div>
                    <button class="delete btn btn-danger btn-sm mx-2">
                    <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
        `

        mealsElement.appendChild(mealElement)
    }

    _displayNewWorkout(workout){
        const workoutsElement = document.getElementById('workout-items')
        const workoutElement = document.createElement('div')
        const dark = document.body.classList.contains('bg-dark');
        workoutElement.classList.add('card','my-2')
        if (dark) {
            workoutElement.classList.add('bg-secondary', 'text-light')
        } else {
            workoutElement.classList.add('bg-light')
        }
        workoutElement.setAttribute('data-id', workout.id)
        workoutElement.innerHTML = `
            <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                    <h4 class="mx-1">${workout.name}</h4>
                    <div
                    class="fs-1 bg-secondary text-white text-center rounded-2 px-2 px-sm-5 border border-light"
                    >
                    ${workout.calories}
                    </div>
                    <button class="delete btn btn-danger btn-sm mx-2">
                    <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            </div>
        `

        workoutsElement.appendChild(workoutElement)
    }

    _overCalorieLimit(remaining, background, calProgressElement){
        if (remaining <= 0) {
            background.classList.remove('bg-light')
            background.classList.add('bg-danger')
            background.classList.add('text-light')
            calProgressElement.classList.remove('bg-success')
            calProgressElement.classList.add('bg-danger')
        } else {
            if (background.classList.contains('bg-secondary')) {
                background.classList.remove('bg-danger')
                return
            } else {
                background.classList.remove('bg-danger')
                background.classList.add('bg-light')
                background.classList.remove('text-light')
            }
            calProgressElement.classList.remove('bg-danger')
            calProgressElement.classList.add('bg-success')
        }
    }

    _render(){
        this._displayCaloriesTotal();
        this._displayCaloriesBurned();
        this._displayCaloriesConsumed();
        this._displayCaloriesRemaining();
        this._displayCaloriesProgress();
    }
}

class Meal {
    constructor(name, calories){
        this.id = Math.random().toString(16).slice(2);
        this.name = name;
        this.calories = calories;
    }
}

class Workout {
    constructor(name, calories){
        this.id = Math.random().toString(16).slice(2);
        this.name = name;
        this.calories = calories;
    }
}

class Storage {
    static getCalorieLimit(defaultLimit = 2000) {
        let calorieLimit;
        if (localStorage.getItem('calorieLimit') === null) {
            calorieLimit = defaultLimit
        } else {
            calorieLimit = +localStorage.getItem('calorieLimit')
        }
        return calorieLimit;
    }

    static setCalorieLimit(calorieLimit) {
        localStorage.setItem('calorieLimit', calorieLimit)
    }

    static getTotalCalories(defaultCalories = 0) {
        let totalCalories;
        if (localStorage.getItem('totalCalories') === null) {
            totalCalories = defaultCalories;
        } else {
            totalCalories = +localStorage.getItem('totalCalories')
        }
        return totalCalories;
    }
    
    static updateTotalCalories(calories){
        localStorage.setItem('totalCalories', calories)
    }

    static getMeals() {
        let meals;
        if (localStorage.getItem('meals') === null) {
            meals = [];
        } else {
            meals = JSON.parse(localStorage.getItem('meals'))
        }
        return meals;
    }

    static saveMeal(meal) {
        const meals = Storage.getMeals();
        meals.push(meal)
        localStorage.setItem('meals', JSON.stringify(meals))
    }

    static getWorkouts() {
        let workouts;
        if (localStorage.getItem('workouts') === null) {
            workouts = [];
        } else {
            workouts = JSON.parse(localStorage.getItem('workouts'))
        }
        return workouts;
    }

    static saveWorkout(workout) {
        const workouts = Storage.getWorkouts();
        workouts.push(workout)
        localStorage.setItem('workouts', JSON.stringify(workouts))
    }

    static removeWorkout(id) {
        const workouts = Storage.getWorkouts();
        workouts.forEach((workout, index) => {
            if (workout.id === id) {
                workouts.splice(index, 1)
            }
        });

        localStorage.setItem('workouts', JSON.stringify(workouts))
    }

    static removeMeal(id) {
        const meals = Storage.getMeals();
        meals.forEach((meal, index) => {
            if (meal.id === id) {
                meals.splice(index, 1)
            }
        });

        localStorage.setItem('meals', JSON.stringify(meals))
    }

    static clearAll() {
        localStorage.removeItem('totalCalories');
        localStorage.removeItem('meals');
        localStorage.removeItem('workouts');
        

        // localStorage.clear();
    }
}

class App {
    constructor(){
        this._tracker = new CalorieTracker();
        this._tracker.loadItems();
        this._loadEventListeners();
    }
    
    _loadEventListeners(){
        document.getElementById('meal-form').addEventListener('submit', this._newItem.bind(this, 'meal'))
        document.getElementById('workout-form').addEventListener('submit', this._newItem.bind(this, 'workout'))
        document.getElementById('meal-items').addEventListener('click', this._removeItem.bind(this, 'meal'))
        document.getElementById('workout-items').addEventListener('click', this._removeItem.bind(this, 'workout'))
        document.getElementById('filter-meals').addEventListener('keyup', this._filterItems.bind(this, 'meal'))
        document.getElementById('filter-workouts').addEventListener('keyup', this._filterItems.bind(this, 'workout'))
        document.getElementById('reset').addEventListener('click', this._resetItems.bind(this))
        document.getElementById('limit-form').addEventListener('submit', this._setDailyLimit.bind(this))
        document.getElementById('lightDark').addEventListener('click', this._lightDarkMode.bind(this))        
    }

    _newItem(type, e){ 
        e.preventDefault();
        const name = document.getElementById(`${type}-name`)
        const calories = document.getElementById(`${type}-calories`)

        if (name.value === '' || calories.value === ''){
            alert(`Please provide a ${type} name and the amount of calories! :)`);
            return;
        }

        if (type === 'meal') {
            const meal = new Meal(name.value, parseInt(calories.value));
            this._tracker.addMeal(meal);
        } else {
            const workout = new Workout(name.value, parseInt(calories.value));
            this._tracker.addWorkout(workout);
        } 

        name.value = ''
        calories.value = ''

        const collapseItem = document.getElementById(`collapse-${type}`)
        const bsCollapse = new bootstrap.Collapse(collapseItem, { toggle: true })
    }

    _removeItem(type, e){
        if (e.target.classList.contains('delete') || e.target.classList.contains('fa-xmark')){
            if(confirm('Are you sure you want to remove this item? ;)')){
                const id = e.target.closest('.card').getAttribute('data-id')
                type === 'meal' ? this._tracker.removeMeal(id) : this._tracker.removeWorkout(id);

                e.target.closest('.card').remove();
            }
        }
    }

    _filterItems(type, e){
        const text = e.target.value.toLowerCase()
        document.querySelectorAll(`#${type}-items .card`).forEach((item) => {
            const name = item.firstElementChild.firstElementChild.textContent
            if (name.toLowerCase().indexOf(text) !== -1) {
                item.style.display = 'block'
            } else {
                item.style.display = 'none'
            }
        })
    }

    _resetItems() {
        this._tracker.reset();
        document.getElementById('meal-items').innerHTML = ''
        document.getElementById('workout-items').innerHTML = ''
        document.getElementById('filter-meals').value = ''
        document.getElementById('filter-workouts').value = ''
    }

    _setDailyLimit(e){
        e.preventDefault();

        const limit = document.getElementById('limit');

        if(limit.value === '') {
            alert('Please enter a numeric value');
            limit.value = ''
            return;
        } 

        this._tracker.setDailyLimit(+limit.value);
        limit.value = '';

        const limitModal = document.getElementById('limit-modal');
        const modal = bootstrap.Modal.getInstance(limitModal);
        modal.hide();
    }

    _lightDarkMode(e) {
        const gainLossCard = document.getElementById('gain-loss')
        if (e.target.getAttribute('checked')) {
            e.target.removeAttribute('checked')
            this._lightMode(gainLossCard);
            e.target.nextElementSibling.textContent = 'Light Mode'
        } else {
            e.target.setAttribute('checked', 'checked')
            this._darkMode(gainLossCard);
            e.target.nextElementSibling.textContent = 'Dark Mode'
        }
    }

    _darkMode(gainLossCard) {
        document.body.classList.toggle('bg-dark')
        const titles = document.querySelectorAll('.border-start');
        console.log('titles', titles)
        titles.forEach((title) => {
            title.classList.toggle('text-light')
        })
        gainLossCard.classList.toggle('border')
        gainLossCard.classList.toggle('border-light')
        gainLossCard.classList.toggle('bg-dark')
        gainLossCard.classList.toggle('bg-success')
        const cards = document.querySelectorAll('.card.bg-light')
        cards.forEach((card) => {
            card.classList.remove('bg-light')
            card.classList.add('bg-secondary')
            card.classList.add('text-light')
        })
    }

    _lightMode(gainLossCard) {
        document.body.classList.toggle('bg-dark')
        const titles = document.querySelectorAll('.border-start')
        titles.forEach((title) => {
            title.classList.toggle('text-light')
        })
        gainLossCard.classList.toggle('border')
        gainLossCard.classList.toggle('border-light')
        gainLossCard.classList.toggle('bg-success')
        gainLossCard.classList.toggle('bg-dark')
        const cards = document.querySelectorAll('.card.bg-secondary')
        cards.forEach((card) => {
            card.classList.add('bg-light')
            card.classList.remove('bg-secondary')
            card.classList.remove('text-light')
        })
    }
} 

const app = new App();
