<template>
  <div class="models-page">
    <header>
      <h1>Список моделей</h1>
    </header>

    <main>
      <!-- Форма добавления новой модели -->
      <div class="add-model-form">
        <form @submit.prevent="addModel" class="add-model-form">
          <h2 class="form-title">Добавить новую модель</h2>
          <!-- Имя модели -->
          <label for="model-name" class="form-label">Имя модели</label>
          <div class="form-group">
            <input
              id="model-name"
              v-model="newModel.name"
              type="text"
              class="form-input"
              required
            />
          </div>

          <!-- Длина пластика -->
          <label for="plastic-length" class="form-label">Длина пластика (мм)</label>
          <div class="form-group">
            <input
              id="plastic-length"
              v-model.number="newModel.plasticLength"
              type="number"
              class="form-input"
              :class="{ 'invalid-input': isPlasticLengthInvalid }"
              required
            />
            <p v-if="isPlasticLengthInvalid" class="error-message">
              Длина пластика не может быть отрицательной.
            </p>
          </div>

          <!-- Время печати -->
          <label for="printing-time" class="form-label">Время печати (сек)</label>
          <div class="form-group">
            <input
              id="printing-time"
              v-model.number="newModel.printingTime"
              type="number"
              class="form-input"
              :class="{ 'invalid-input': isPrintingTimeInvalid }"
              required
            />
            <p v-if="isPrintingTimeInvalid" class="error-message">
              Время печати не может быть отрицательным.
            </p>
          </div>

          <!-- Кнопка добавления -->
          <button type="submit" class="button button__submit" :disabled="isFormInvalid">
            Добавить
          </button>
        </form>
      </div>
      <div class="models-lists">
        <!-- Список созданных моделей -->
        <div class="model-list">
          <h2>Созданные модели</h2>
          <div class="sort-options">
            <h3>Сортировка</h3>
            <button @click="sortBy('name', 'created')">По имени</button>
            <button @click="sortBy('createdAt', 'created')">По дате создания</button>
            <button @click="sortBy('plasticLength', 'created')">По длине пластика</button>
          </div>
          <div v-if="createdModels.length === 0" class="empty-message">
            <p>Список созданных моделей пуст. Добавьте новую модель.</p>
          </div>
          <ul v-else>
            <li v-for="model in sortedCreatedModels" :key="model.id">
              <div class="model-info">
                <h3>{{ model.name }}</h3>
                <p>
                  Дата создания:
                  {{ model.createdAt ? formatDateTime(model.createdAt) : 'Неизвестно' }}
                </p>
                <p>Требуемая длина пластика: {{ model.plasticLength }} мм</p>
                <p>Время печати: {{ model.printingTime }} минут</p>
              </div>
              <div class="actions">
                <button @click="deleteModel(model)">Удалить модель</button>
                <button @click="copyModel(model)">Копировать модель</button>
              </div>
            </li>
          </ul>
        </div>

        <!-- Список моделей в печати -->
        <div class="model-list">
          <h2>Модели в печати</h2>
          <div class="sort-options">
            <h3>Сортировка</h3>
            <button @click="sortBy('name', 'printing')">По имени</button>
            <button @click="sortBy('createdAt', 'printing')">По дате создания</button>
            <button @click="sortBy('plasticColor', 'printing')">По цвету пластика</button>
          </div>
          <div v-if="printingModels.length === 0" class="empty-message printing">
            <p>Список пуст.</p>
          </div>
          <ul v-else>
            <li
              v-for="model in sortedPrintingModels"
              :key="model.id"
              :style="{ borderColor: model.plasticColor || 'defaultColor' }"
            >
              <div class="model-info">
                <h3>{{ model.name }}</h3>
                <p>Пластик: {{ model.plasticColor }}</p>
                <p>Осталось печатать: {{ model.remainingTime }} минут</p>
              </div>
            </li>
          </ul>
        </div>

        <!-- Список готовых моделей -->
        <div class="model-list">
          <h2>Готовые модели</h2>
          <div class="sort-options">
            <h3>Сортировка</h3>
            <button @click="sortBy('name', 'done')">По имени</button>
            <button @click="sortBy('createdAt', 'done')">По дате создания</button>
            <button @click="sortBy('plasticLength', 'done')">По длине пластика</button>
          </div>
          <div v-if="completedModels.length === 0" class="empty-message done">
            <p>Список пуст.</p>
          </div>
          <ul v-else>
            <li
              v-for="model in sortedCompletedModels"
              :key="model.id"
              :style="{ borderColor: model.color }"
            >
              <div class="model-info">
                <h3>{{ model.name }}</h3>
                <p>Пластик: {{ model.color }}</p>
                <p>Длина использованного пластика: {{ model.plasticLength }} мм</p>
                <p>Общее время печати: {{ model.printingTime }} минут</p>
                <p>Дата завершения: {{ formatDateTime(model.createdAt) }}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts">
import axios from 'axios'
import type { Printer } from '@/modules/interfaces/IPrinter'
import type { Model } from '@/modules/interfaces/IModel'
import type { Plastic } from '@/modules/interfaces/IPlastic'

export default {
  data() {
    return {
      printers: [] as Printer[], // Список принтеров
      models: [] as Model[], // Список моделей
      plastics: [] as Plastic[], // Список пластиков
      newModel: {
        name: '',
        plasticLength: '',
        printingTime: '',
        createdAt: new Date().toISOString(),
        status: 'created', // По умолчанию "созданная"
      },
      sortKeyCreated: 'createdAt',
      sortKeyPrinting: 'createdAt',
      sortKeyCompleted: 'createdAt',
      apiUrl: 'http://localhost:3000/models', // URL для запросов
    }
  },
  computed: {
    createdModels() {
      return this.models.filter((model) => model.status === 'created')
    },
    printingModels() {
      return this.models.filter((model) => model.status === 'printing')
    },
    completedModels() {
      return this.models.filter((model) => model.status === 'done')
    },
    sortedCreatedModels() {
      return this.sortModels(this.createdModels, this.sortKeyCreated)
    },
    sortedPrintingModels() {
      return this.sortModels(this.printingModels, this.sortKeyPrinting)
    },
    sortedCompletedModels() {
      return this.sortModels(this.completedModels, this.sortKeyCompleted)
    },
    isPlasticLengthInvalid() {
      return Number(this.newModel.plasticLength) < 0
    },
    isPrintingTimeInvalid() {
      return Number(this.newModel.printingTime) < 0
    },
    isFormInvalid() {
      return this.isPlasticLengthInvalid || this.isPrintingTimeInvalid
    },
  },
  methods: {
    async fetchModels() {
      try {
        const response = await axios.get(this.apiUrl)
        this.models = response.data
      } catch (error) {
        console.error('Ошибка загрузки моделей:', error)
      }
    },
    async addModel() {
      try {
        const newModel = { ...this.newModel }
        const response = await axios.post(this.apiUrl, newModel)
        this.models.push(response.data)
        this.newModel = {
          name: '',
          plasticLength: '',
          printingTime: '',
          createdAt: new Date().toISOString(),
          status: 'created',
        }
      } catch (error) {
        console.error('Ошибка добавления модели:', error)
      }
    },
    async copyModel(model: { name: any }) {
      try {
        const copiedModel = {
          ...model,
          id: undefined, // Убираем старое id, чтобы база данных создала новый уникальный ID
          name: `${model.name} (Копия)`,
          createdAt: new Date().toISOString(), // Обновляем дату создания
          status: 'created', // Статус копии
        }

        const response = await axios.post(this.apiUrl, copiedModel)
        this.models.push(response.data)
      } catch (error) {
        console.error('Ошибка копирования модели:', error)
      }
    },
    async deleteModel(model: { status: string; id: string | number }) {
      console.log(this.models)
      try {
        if (model.status !== 'created') {
          alert('Удалять можно только созданные модели.')
          throw new Error('Удалять можно только созданные модели.')
          return
        }
        this.models = this.models.filter((m) => m.id !== model.id)
        await axios.delete(`${this.apiUrl}/${model.id}`)
      } catch (error) {
        console.error('Ошибка удаления модели:', error)
      }
    },
    formatDateTime(dateTime: string | number | Date | undefined) {
      if (!dateTime) {
        return 'Неизвестно' // или любое другое дефолтное значение
      }
      const date = new Date(dateTime)

      // Проверяем, является ли объект valid Date
      if (isNaN(date.getTime())) {
        return '' // Возвращаем пустую строку или другое значение по умолчанию
      }

      const options: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }

      return date.toLocaleString('ru-RU', options).replace(', ', ' ')
    },

    sortBy(key: string, category: string) {
      if (category === 'created') {
        this.sortKeyCreated = key
      }
      if (category === 'printing') {
        this.sortKeyPrinting = key
      }
      if (category === 'done') {
        this.sortKeyCompleted = key
      }
    },
    sortModels(
      models: {
        id: string | number
        name: string
        plasticLength: number
        inQueue: boolean
        status: string
        progress?: number | undefined
        perimeterLength?: number | undefined
        printingTime?: number | undefined
        createdAt?: string | number | Date | undefined
        plasticColor?: string
        remainingTime?: number
        color?: string
      }[],
      sortKey: string,
    ) {
      return [...models].sort((a, b) => {
        if (sortKey === 'name') {
          return a.name.localeCompare(b.name)
        } else if (sortKey === 'plasticLength') {
          return a.plasticLength - b.plasticLength
        }

        // Проверяем, что a.createdAt и b.createdAt не undefined
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0

        return dateA - dateB
      })
    },
  },
  async mounted() {
    await this.fetchModels()
  },
}
</script>



<style scoped>
.add-model-form input.invalid-input {
  border: 2px solid red;
}

.error-message {
  color: red;
  font-size: 12px;
}

.models-page {
  font-family: Arial, sans-serif;
  background-color: #ffffff;
  padding: 20px;
}

h2 {
  display: flex;
  gap: 20px;
  justify-content: center;
  color: red;
}

h3 {
  font-size: 20px;
}

.models-lists {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.model-list {
  border: 3px solid #878787;
  border-radius: 10px;
  padding: 10px;
  width: 28%;
  background-color: #a7a9ae;
}

.model-list li {
  border: 2px solid transparent;
  padding: 10px;
  margin-bottom: 10px;
  font-size: 18px;
}

.model-list li[style] {
  border-color: currentColor;
}

.actions {
  margin-top: 10px;
}

.empty-message {
  color: #000000;
  text-align: center;
}

.add-model-form {
  margin-top: 20px;
  width: 30%;
  margin-left: auto;
  margin-right: auto;
  color: #003e80;
}

.add-model-form form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
  width: 100%;
  margin: 20px auto;
  padding: 20px;
  padding-bottom: 0;
  border: 3px solid #000000;
  border-radius: 10px;
  background-color: #ffffff;
}

.add-model-form input {
  padding: 8px;
  font-size: 16px;
  width: 95%;
}

form label {
  display: block;
  font-weight: bold;
}

form input {
  margin-bottom: 15px;
  padding: 8px;
  font-size: 16px;
  width: 95%;
}

.invalid-input {
  border: 2px solid red;
}

.error-message {
  color: red;
  font-size: 12px;
  margin-top: -10px;
  margin-bottom: 10px;
  display: block;
}


.actions > button {
  margin-right: 10px;
}

.add-model-form button,
.actions > button {
  padding: 10px;
  background-color: #0f0675;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 16px;
  border-radius: 5px;
}

.add-model-form button:hover {
  background-color: #0056b3;
}

.sort-options {
  margin-top: 10px;
  text-align: center;
}

.sort-options button {
  margin: 5px;
  padding: 8px 12px;
  background-color: #9c770b;
  color: white;
  border: none;
  cursor: pointer;
  padding: 10px;
  border-radius: 5px;
  font-size: 15px;
}

.sort-options button:hover {
  background-color: #0056b3;
}

h1 {
  text-align: center;
  color: #000000;
}

.button__submit {
  margin: 10px 0 30px 0;
}

</style>
