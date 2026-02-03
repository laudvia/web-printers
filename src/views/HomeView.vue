<template>
  <div class="home">
    <header>
      <h1>Управление 3D-печатью</h1>
    </header>

    <main>
      <section class="printers">
        <div v-if="printers.length === 0">Принтеров не найдено</div>
        <h2>Принтеры</h2>
        <div class="printer" v-for="printer in printers" :key="printer.id">
          <img src="/src/img/printer-img.svg" alt="Принтер" class="printer-image" />
          <div class="printer-info">
            <h3>{{ printer.brand }} {{ printer.modelNumber }} {{ printer.printSpeed }} мм/с</h3>
            <div v-if="printer.error" class="error-container">
              <p>{{ printer.error }}</p>
              <button @click="retryPrinting(printer)">Перепечатать</button>
            </div>

            <p>
              Пластик:
              {{
                printer.plastic
                  ? `${printer.plastic.material} (${printer.plastic.color}) ,
              ${printer.plastic.length} мм`
                  : 'Не установлен'
              }}
            </p>
            <p>Очередь печати:</p>
            <ul>
              <li id="printer-progress" v-for="(model, index) in printer.queue" :key="model.id">
                {{ index + 1 }}. {{ model.name }} ({{ model.plasticLength }} мм) -
                {{ model.progress || 0 }}%
                <div class="progress-bar-container">
                  <div class="progress-bar" :style="{ width: `${model.progress || 0}%` }"></div>
                </div>
              </li>
            </ul>

            <button
              @click="removePlasticFromPrinter(printer)"
              v-if="printer.plastic && !printer.isPrinting"
              class="btn-del"
            >
              Удалить пластик
            </button>

            <button
              @click="addPlasticToPrinter(printer)"
              v-if="!printer.plastic && !printer.isPrinting"
            >
              Установить пластик
            </button>

            <button @click="addModelToPrinterQueue(printer)">Добавить модель в очередь</button>
          </div>
        </div>
      </section>

      <section class="plastics">
        <h2>Пластики</h2>
        <ul>
          <li v-for="plastic in plastics" :key="plastic.id" class="plastic">
            <div class="plastic-info">
              <h3>{{ plastic.material }} ({{ plastic.color }})</h3>
              <span>Длина: {{ plastic.length }} мм</span>
            </div>
            <button @click="selectPlastic(plastic)">Выбрать пластик</button>
          </li>
        </ul>
      </section>

      <section class="models">
        <h2>Модели (не в очереди)</h2>
        <ul>
          <li v-for="model in availableModels" :key="model.id" class="model">
            <img src="/src/img/model.svg" alt="Модель" class="model-image" />
            <h3>{{ model.name }}, {{ model.plasticLength }} мм</h3>
            <button @click="selectModelForQueue(model)">Выбрать модель</button>
          </li>
        </ul>
      </section>
      <div v-if="toastVisible" class="toast" :class="toastType">
        {{ toastMessage }}
      </div>
      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>

    </main>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import axios from 'axios'
import type { Printer } from '@/modules/interfaces/IPrinter'
import type { Model } from '@/modules/interfaces/IModel'
import type { Plastic } from '@/modules/interfaces/IPlastic'
import type { PrintError } from '@/modules/interfaces/IError'

export default defineComponent({
  name: 'HomeView',
  data() {
    return {
      printers: [] as Printer[],
      models: [] as Model[],
      plastics: [] as Plastic[],
      selectedPlastic: null as Plastic | null,
      selectedPrinter: null as Printer | null,
      selectedModel: null as Model | null,
      apiUrl: 'http://localhost:3000',
      toastVisible: false,
      toastMessage: '',
      toastType: 'success',
      errorMessage: null as string | null,  // Добавляем errorMessage
    }
  },
  computed: {
    availableModels(): Model[] {
      return this.models.filter((model) => model.status === 'created')
    },
  },
  methods: {
    showToast(message: string, type: string = 'success') {
      this.toastMessage = message
      this.toastType = type
      this.toastVisible = true
      setTimeout(() => {
        this.toastVisible = false
      }, 3000)
    },
    selectModelForQueue(model: Model) {
      this.selectedModel = model
      this.showToast(`Модель "${model.name}" выбрана для добавления в очередь.`, 'success')
    },
    async addModelToPrinterQueue(printer: Printer) {
      if (!this.selectedModel) {
        this.errorMessage = 'Выберите модель перед добавлением в очередь.'  // Присваиваем errorMessage
        this.showToast(this.errorMessage, 'error')
        return console.error(this.errorMessage)
      }

      if (printer.isPrinting) {
        this.errorMessage = `Принтер ${printer.brand} уже печатает модель. Подождите, пока текущая печать завершится.`  // Присваиваем errorMessage
        this.showToast(this.errorMessage, 'error')
        return;
      }

      if (!printer.plastic || printer.plastic.length < this.selectedModel.plasticLength) {
        this.errorMessage = `Недостаточно пластика на принтере для печати модели "${this.selectedModel.name}".`  // Присваиваем errorMessage
        this.showToast(this.errorMessage, 'error')
        return;
      }

      if (!printer.plastic || printer.plastic.length < this.selectedModel.plasticLength) {
        this.showToast(
          `Недостаточно пластика на принтере для печати модели "${this.selectedModel.name}".`,
          'error',
        )
        return;
      }

      // Добавляем модель в очередь принтера
      printer.queue.push(this.selectedModel)
      printer.selectedModel = null
      this.selectedModel.status = 'printing'
      this.selectedModel.progress = 0
      this.selectedModel.inQueue = true

      try {
        await axios.put(`${this.apiUrl}/models/${this.selectedModel.id}`, this.selectedModel)
        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)
        this.showToast(
          `Модель "${this.selectedModel.name}" добавлена в очередь принтера ${printer.brand}`,
          'success',
        )
        this.startPrinting(this.selectedModel, printer)
      } catch (error) {
        console.error('Ошибка добавления модели в очередь:', error)
      }
    },
    prepareAddToQueue(model: Model) {
      if (this.selectedPrinter) {
        this.addToQueue(model, this.selectedPrinter)
      } else {
        this.showToast('Сначала выберите принтер для добавления модели в очередь.', 'success')
      }
    },
    generateNewId() {
      return `id-${Date.now()}`
    },
    async fetchData() {
      try {
        const [printersRes, modelsRes, plasticsRes] = await Promise.all([
          axios.get<Printer[]>(`${this.apiUrl}/printers`),
          axios.get<Model[]>(`${this.apiUrl}/models`),
          axios.get<Plastic[]>(`${this.apiUrl}/plastics`),
        ])

        this.printers = printersRes.data

        this.models = modelsRes.data.map((model) => ({
          ...model,
          inQueue: model.inQueue || false,
          progress: model.progress || 0,
        }))

        const usedPlasticIds = this.printers
          .filter((printer) => printer.plastic)
          .map((printer) => printer.plastic!.id)

        this.plastics = plasticsRes.data.filter((plastic) => !usedPlasticIds.includes(plastic.id))
      } catch (error) {
        console.error('Ошибка загрузки данных:', error)
      }
    },
    async retryPrinting(printer: Printer) {
      if (printer.queue && printer.queue.length > 0) {
        const modelToRetry = printer.queue[0]
        modelToRetry.progress = 0
        printer.error = null
        printer.isPrinting = true

        try {
          await axios.put(`${this.apiUrl}/models/${modelToRetry.id}`, modelToRetry)
          await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)
          this.startPrinting(modelToRetry, printer) // Запускаем печать заново
        } catch (error) {
          console.error('Ошибка повторного запуска печати:', error)
        }
      }
    },

    async addPlasticToPrinter(printer: Printer) {
      if (printer.isPrinting) {
        this.errorMessage = 'Невозможно установить пластик во время печати';
      }

      if (printer.plastic) {
        throw new Error('Принтер уже имеет установленный пластик')
      }
      if (this.selectedPlastic) {
        printer.plastic = this.selectedPlastic

        try {
          await axios.put(`${this.apiUrl}/plastics/${this.selectedPlastic.id}`, {
            ...this.selectedPlastic,
            printerId: printer.id,
          })
          this.plastics = this.plastics.filter((p) => p.id !== this.selectedPlastic?.id)
          await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)
          this.showToast(`Пластик установлен в принтер ${printer.brand}`, 'success')
        } catch (error) {
          console.error('Ошибка установки пластика:', error)
        } finally {
          this.selectedPlastic = null
        }
      } else {
        console.error('Выберите пластик перед установкой!')
        this.showToast('Выберите пластик перед установкой!', 'error')
      }
    },

    async removePlasticFromPrinter(printer: Printer) {
      if (printer.isPrinting) {
        const errmsg = 'Невозможно удалить пластик во время печати'
        throw new Error(errmsg)
        this.showToast(errmsg, 'error')
        return
      }

      const removedPlastic = printer.plastic
      printer.plastic = null

      try {
        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)

        if (removedPlastic) {
          this.plastics.push(removedPlastic)
        }

        this.showToast(`Пластик успешно удалён с принтера ${printer.brand}`, 'success')
      } catch (error) {
        console.error('Ошибка удаления пластика:', error)
        this.showToast('Произошла ошибка при удалении пластика.', 'error')
      }
    },

    async addToQueue(model: Model, printer: Printer) {
      if (!printer.plastic || printer.plastic.length < model.plasticLength) {
        this.showToast(
          `Недостаточно пластика на принтере для печати модели "${model.name}".`,
          'error',
        )
        return
      }

      model.status = 'printing'
      model.progress = 0

      printer.queue.push(model)
      printer.isPrinting = true
      model.inQueue = true

      try {
        await axios.put(`${this.apiUrl}/models/${model.id}`, model)

        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)

        this.showToast(
          `Модель "${model.name}" добавлена в очередь принтера ${printer.brand}`,
          'success',
        )

        this.startPrinting(model, printer)
      } catch (error) {
        console.error('Ошибка добавления модели в очередь:', error)
      }
    },

    async finishPrinting(printingModel: Model, printer: Printer) {
      const doneModel = {
        ...printingModel,
        status: 'done',
        color: printer.plastic?.color || 'Неизвестный',
        progress: 100,
        createdAt: new Date().toISOString(),
      }

      try {
        await axios.put(`${this.apiUrl}/models/${printingModel.id}`, doneModel)

        this.showToast(`Модель "${doneModel.name}" завершена и сохранена в базе данных!`, 'success')

        printer.isPrinting = false
        printer.queue = printer.queue.filter((m) => m.id !== printingModel.id)

        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)

        await this.fetchData()
      } catch (error) {
        console.error('Ошибка завершения печати:', error)
      }
    },
    // Дополнительная функция для расчета времени печати
    calculatePrintingTime(model: Model, printer: Printer): number {
      return model.plasticLength / printer.printSpeed
    },

    selectPlastic(plastic: Plastic) {
      this.selectedPlastic = plastic
      this.showToast(`Выбран пластик: ${plastic.material} (${plastic.color})`, 'success')
    },

    generateRandomError() {
      const roll = Math.floor(Math.random() * 100) + 1

      if (roll <= 1) {
        // 1% вероятность ошибки
        const errorCause = this.generateErrorCause()
        return {
          message: 'Произошла ошибка во время печати',
          cause: errorCause,
        }
      }

      return null
    },

    // Выбор причины ошибки
    generateErrorCause() {
      const causes = [
        'obryv_niti', // обрыв нити
        'peregrev_printer', // перегрев принтера
        'otkleivanie_modeli', // отклеивание модели
      ]
      const randomIndex = Math.floor(Math.random() * causes.length)
      return causes[randomIndex]
    },

    async handleError(error: PrintError, printer: Printer, model: Model) {
      let errorMessage = ''

      switch (error.cause) {
        case 'obryv_niti':
          errorMessage = `Ошибка на принтере ${printer.brand}: обрыв нити пластика!`
          break
        case 'peregrev_printer':
          errorMessage = `Ошибка на принтере ${printer.brand}: перегрев принтера!`
          break
        case 'otkleivanie_modeli':
          errorMessage = `Ошибка на принтере ${printer.brand}: модель отклеилась от основания!`
          break
      }

      printer.error = errorMessage

      printer.isPrinting = false

      const modelToReturn = { ...model, progress: null, status: 'created' }

      try {
        await axios.post(`${this.apiUrl}/models`, modelToReturn)
        console.log(`Модель ${model.name} возвращена в статус "created".`)
      } catch (error) {
        console.error("Ошибка при возвращении модели в статус 'created':", error)
      }

      try {
        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)
      } catch (error) {
        console.error('Ошибка обновления принтера:', error)
      }

      this.showToast(errorMessage, 'error')
    },

    async updatePrinter(printer: Printer) {
      try {
        await axios.put(`${this.apiUrl}/printers/${printer.id}`, printer)
      } catch (error) {
        console.error('Ошибка обновления принтера:', error)
      }
    },

    startPrinting(printingModel: Model, printer: Printer) {
      if (!printingModel) throw new Error('Не назначена модель для печати')
      if (!printer.plastic) throw new Error('Не установлен пластик для печати')
      printer.isPrinting = true
      const printingTimeInSeconds = printingModel.plasticLength / printer.printSpeed
      const intervalTime = (printingTimeInSeconds / 10) * 1000
      const plasticUsagePerStep = printingModel.plasticLength / 10

      const intervalId = setInterval(async () => {
        if ((printingModel.progress || 0) < 100) {
          const error = this.generateRandomError()
          if (error) {
            this.handleError(error, printer, printingModel)
            clearInterval(intervalId)
            return
          }

          printingModel.progress = (printingModel.progress || 0) + 10

          if (printer.plastic) {
            printer.plastic.length -= plasticUsagePerStep
            if (printer.plastic.length < 0) printer.plastic.length = 0
            try {
              await axios.put(`${this.apiUrl}/plastics/${printer.plastic.id}`, printer.plastic)
            } catch (err) {
              console.error('Ошибка обновления пластика:', err)
            }
          }

          try {
            await axios.put(`${this.apiUrl}/models/${printingModel.id}`, {
              progress: printingModel.progress,
            })
            const modelInQueue = printer.queue.find((m) => m.id === printingModel.id)
            if (modelInQueue) modelInQueue.progress = printingModel.progress
          } catch (err) {
            console.error('Ошибка обновления модели:', err)
          }
        } else {
          clearInterval(intervalId)
          printer.isPrinting = false

          if (printer.queue.length > 0) {
            const nextModel = printer.queue.shift()
            if (nextModel) {
              this.startPrinting(nextModel, printer)
            }
          }

          await this.finishPrinting(printingModel, printer)
        }
      }, intervalTime)
    },
  },

  mounted() {
    this.fetchData().then(() => {
      this.models.forEach((model) => {
        // if (!model.progress) {
        //   model.progress = 0
        // }
      })
    })
  },
})
</script>



<style scoped>
.toast {
  position: fixed;
  top: 20px;
  left: 80%;
  transform: translateX(-50%);
  background-color: #333;
  color: #fff;
  padding: 10px 20px;
  border-radius: 5px;
  opacity: 0;
  animation: fadeInOut 5s forwards;
}

.toast.success {
  background-color: rgb(0, 156, 0);
}

.toast.error {
  background-color: red;
}

@keyframes fadeInOut {
  0% {
    opacity: 0;
  }

  20% {
    opacity: 1;
  }

  80% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

.home {
  font-family: Arial, sans-serif;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

header {
  text-align: center;
  margin-bottom: 30px;
}

header h1 {
  color: #000000;
  margin: 0;
}

main {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
}

section {
  flex: 1 1 calc(33% - 20px);
  background: #a7a9ae;
  border: 3px solid #878787;
  border-radius: 8px;
  padding: 20px;
  box-sizing: border-box;
  max-width: 350px;
  min-width: 280px;
  margin: 10px;
}

h2 {
  font-size: 22px;
  margin-bottom: 20px;
  color: #ff0000;
  text-align: center;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.printer,
.model,
.plastic {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 15px;
}

.printer-info {
  margin-top: 10px;
}

.printer-image,
.model-image,
.plastic-image {
  width: 70px;
  height: 70px;
  object-fit: contain;
  margin-bottom: 10px;
  margin-top: 25px;
}

button {
  background-color: #0f0675;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px 20px;
  cursor: pointer;
  width: 100%;
  margin-top: 10px;
  font-size: 15px;
}

.progress-bar-container {
  width: 100%;
  height: 10px;
  background-color: #ffffff;
  border-radius: 5px;
  overflow: hidden;
  margin-top: 10px;
}

.progress-bar {
  height: 100%;
  background-color: #00ff08;
  transition: width 0.5s ease;
}

.printer-error {
  background-color: #ffdddd;
  color: #d8000c;
  padding: 10px;
  border: 1px solid #d8000c;
  margin-top: 10px;
}

.error-message {
  font-weight: bold;
}

.home {
  font-family: Arial, sans-serif;
}

.printer-card {
  border: 1px solid #ccc;
  padding: 10px;
  margin: 10px;
  border-radius: 5px;
}

.error-container {
  background-color: #ab3a44;
  color: #ffffff;
  border: 2px solid #000000;
  padding: 10px;
  border-radius: 5px;
  margin-top: 10px;
}

.queue {
  margin-top: 10px;
}

button:hover {
  background-color: rgb(70, 113, 244);
}

.btn-del {
  background-color: #d8000c;
}

.btn-del:hover {
  background-color: #b9535f;
}

@media (max-width: 768px) {
  section {
    flex: 1 1 100%;
    max-width: 100%;
  }

  .printer-image,
  .model-image {
    width: 50px;
    height: 50px;
  }

  h2 {
    font-size: 16px;
  }

  button {
    padding: 8px 15px;
  }
}
</style>
