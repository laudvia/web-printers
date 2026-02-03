<template>
    <div class="printer">
      <img src="/src/img/printer-img.png" alt="Принтер" class="printer-image" />
      <div class="printer-info">
        <h3>{{ printer.brand }} {{ printer.modelNumber }} ({{ printer.printSpeed }} мм/с)</h3>
        <div v-if="printer.error" class="error-container">
          <p>{{ printer.error }}</p>
          <button @click="$emit('retry-printing', printer)">Перепечатать</button>
        </div>
        <p>
          Пластик: 
          {{ printer.plastic ? `${printer.plastic.material} (${printer.plastic.color}), ${printer.plastic.length} мм` : "Не установлен" }}
        </p>
        <ul>
          <li v-for="(model, index) in printer.queue" :key="model.id">
            {{ index + 1 }}. {{ model.name }} ({{ model.plasticLength }} мм) - {{ model.progress || 0 }}%
            <div class="progress-bar-container">
              <div class="progress-bar" :style="{ width: `${model.progress || 0}%` }"></div>
            </div>
          </li>
        </ul>
        <button @click="$emit('remove-plastic', printer)" v-if="printer.plastic && !printer.isPrinting" class="btn-del">
          Удалить пластик
        </button>
        <button @click="$emit('add-plastic', printer)" v-if="!printer.plastic && !printer.isPrinting">
          Установить пластик
        </button>
        <button @click="$emit('add-model', printer)">Добавить модель в очередь</button>
      </div>
    </div>
  </template>
  
  <script lang="ts">
  import { defineComponent } from "vue";
  import type { Printer } from "@/modules/interfaces/IPrinter";
  
  export default defineComponent({
    name: "PrinterCard",
    props: {
      printer: { type: Object as () => Printer, required: true }
    }
  });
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
  background-color: green;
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

/* Основные стили */
.home {
  font-family: Arial, sans-serif;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  /* Центрируем контейнер */
}

header {
  text-align: center;
  margin-bottom: 30px;
  /* Увеличим отступ */
}

header h1 {
  font-size: 24px;
  color: #333;
  margin: 0;
}

main {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  /* Центрируем содержимое по горизонтали */
}

section {
  flex: 1 1 calc(33% - 20px);
  background: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  box-sizing: border-box;
  /* Учитываем padding в расчете ширины */
  max-width: 350px;
  /* Ограничиваем ширину каждого блока */
  min-width: 280px;
  /* Устанавливаем минимальную ширину */
  margin: 10px;
  /* Отступ между секциями */
}

h2 {
  font-size: 18px;
  margin-bottom: 15px;
  /* Увеличим отступ */
  color: #555;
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
  /* Убираем горизонтальную верстку */
  align-items: center;
  text-align: center;
  /* Центрируем текст */
  margin-bottom: 15px;
  /* Увеличиваем отступ */
}

.printer-info {
  margin-top: 10px;
  /* Отступ сверху */
}

.printer-image,
.model-image {
  width: 70px;
  /* Увеличиваем размер изображения */
  height: 70px;
  object-fit: contain;
  margin-bottom: 10px;
  /* Отступ снизу */
}

button {
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
  padding: 10px 20px;
  cursor: pointer;
  width: 100%;
  /* Кнопки растягиваем по ширине */
  margin-top: 10px;
  /* Отступ сверху */
}

button:hover {
  background-color: #45a049;
}

.progress-bar-container {
  width: 100%;
  height: 10px;
  background-color: #e0e0e0;
  border-radius: 5px;
  overflow: hidden;
  margin-top: 10px;
}

.progress-bar {
  height: 100%;
  background-color: #4caf50;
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
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
  padding: 10px;
  border-radius: 5px;
  margin-top: 10px;
}

.queue {
  margin-top: 10px;
}


button:hover {
  background-color: #0056b3;
}

.btn-del{
  background-color: #d8000c
}

/* Стили для маленьких экранов (мобильная версия) */
@media (max-width: 768px) {
  section {
    flex: 1 1 100%;
    /* Все секции на мобильных устройствах занимают всю ширину */
    max-width: 100%;
  }

  .printer-image,
  .model-image {
    width: 50px;
    /* Уменьшаем изображения */
    height: 50px;
  }

  h2 {
    font-size: 16px;
    /* Уменьшаем размер заголовков на мобильных */
  }

  button {
    padding: 8px 15px;
    /* Уменьшаем отступы в кнопках */
  }
}
  </style>
  