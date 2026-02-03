<template>
  <div class="printers-page">
    <header>
      <h1>Список принтеров</h1>
    </header>

    <main>
      <div class="form-container">
        <h2>Добавить новый принтер</h2>
        <form @submit.prevent="addPrinter">
          <div class="form-group">
            <label for="printer-brand" class="form-label">Бренд</label>
            <input
              id="printer-brand"
              v-model="newPrinter.brand"
              type="text"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label for="printer-model" class="form-label">Модель</label>
            <input
              id="printer-model"
              v-model="newPrinter.modelNumber"
              type="text"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label for="print-speed" class="form-label">Скорость (мм/с)</label>
            <input
              id="print-speed"
              v-model.number="newPrinter.printSpeed"
              type="number"
              class="form-input"
              :class="{ 'invalid': isSpeedInvalid }"
              required
            />
            <p v-if="isSpeedInvalid" class="error-message">Скорость печати должна быть положительным числом.</p>
          </div>

          <div class="form-actions">
            <button class="submit" type="submit" :disabled="isSpeedInvalid">Добавить</button>
          </div>
        </form>
      </div>

      <div v-if="editingPrinter" class="form-container">
        <h2>Редактировать принтер</h2>
        <form @submit.prevent="saveEditedPrinter">
          <div class="form-group">
            <label for="edit-printer-brand" class="form-label">Бренд</label>
            <input
              id="edit-printer-brand"
              v-model="editingPrinter.brand"
              type="text"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label for="edit-printer-model" class="form-label">Модель</label>
            <input
              id="edit-printer-model"
              v-model="editingPrinter.modelNumber"
              type="text"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label for="edit-print-speed" class="form-label">Скорость (мм/с)</label>
            <input
              id="edit-print-speed"
              v-model.number="editingPrinter.printSpeed"
              type="number"
              class="form-input"
              :class="{ 'invalid': isSpeedInvalidForEditing }"
              required
            />
            <p v-if="isSpeedInvalidForEditing" class="error-message">Скорость печати должна быть положительным числом.</p>
          </div>

          <div class="form-actions">
            <button class="submit" type="submit" :disabled="isSpeedInvalidForEditing">Сохранить</button>
            <button type="button" @click="cancelEdit">Отмена</button>
          </div>
        </form>
      </div>

      <div v-if="printers.length === 0" class="empty-message">
        <p>Список принтеров пуст. Добавьте новый принтер.</p>
      </div>

      <div v-else>
        <ul class="printer-list">
          <li v-for="printer in printers" :key="printer.id" :class="{ busy: isPrinterBusy(printer) }">
            <div class="printer-info">
              <h2>{{ printer.brand }} {{ printer.modelNumber }}</h2>
              <p>Пластик: {{ printer.plastic?.material || "Не установлен" }}</p>
              <p>Скорость печати: {{ printer.printSpeed }} мм/с</p>
              <p>Статус: {{ printer.isPrinting ? "Печать в процессе" : "Свободен" }}</p>
            </div>

            <div class="actions">
              <button @click="startEditPrinter(printer)" :disabled="isPrinterBusy(printer)">Редактировать</button>
              <button @click="deletePrinter(printer)" :disabled="isPrinterBusy(printer)">Удалить</button>
            </div>
            <p v-if="isPrinterBusy(printer)" class="warning">
              Чтобы удалить или редактировать принтер, завершите печать и удалите пластик.
            </p>
          </li>
        </ul>
      </div>
    </main>
  </div>
</template>

<script lang="ts">
import axios from "axios";
import type { Printer } from "@/modules/interfaces/IPrinter";
import type { Model } from "@/modules/interfaces/IModel";
import type { Plastic } from "@/modules/interfaces/IPlastic";

export default {
  data() {
    return {
      printers: [] as Printer[],
      models: [] as Model[],
      plastics: [] as Plastic[],
      selectedPlastic: null as Plastic | null,
      newPrinter: {
        brand: "",
        modelNumber: "",
        printSpeed: 0,
      },
      editingPrinter: null as Printer | null,
      apiUrl: "http://localhost:3000/printers",
    };
  },
  computed: {
    isSpeedInvalid() {
      return this.newPrinter.printSpeed <= 0 || isNaN(this.newPrinter.printSpeed);
    },
    isSpeedInvalidForEditing() {
      return this.editingPrinter!.printSpeed <= 0 || isNaN(this.editingPrinter?.printSpeed ?? 0);
    },
  },
  methods: {
    async fetchPrinters() {
      try {
        const response = await axios.get(this.apiUrl);
        this.printers = response.data;
      } catch (error) {
        console.error("Ошибка загрузки принтеров:", error);
      }
    },
    async addPrinter() {
      if (this.isSpeedInvalid) return;
      try {
        const newPrinter = {
          brand: this.newPrinter.brand,
          modelNumber: this.newPrinter.modelNumber,
          printSpeed: this.newPrinter.printSpeed,
          plastic: null,
          isPrinting: false,
        };
        const response = await axios.post(this.apiUrl, newPrinter);
        this.printers.push(response.data);
        this.newPrinter = { brand: "", modelNumber: "", printSpeed: 0 };
      } catch (error) {
        console.error("Ошибка добавления принтера:", error);
      }
    },
    async deletePrinter(printer: Printer) {
      try {
        await axios.delete(`${this.apiUrl}/${printer.id}`);
        this.printers = this.printers.filter((p) => p.id !== printer.id);
      } catch (error) {
        console.error("Ошибка удаления принтера:", error);
      }
    },
    startEditPrinter(printer: Printer) {
      this.editingPrinter = { ...printer };
    },
    async saveEditedPrinter() {
      if (this.isSpeedInvalidForEditing) return;
      try {
        const response = await axios.put(`${this.apiUrl}/${this.editingPrinter?.id}`, this.editingPrinter);
        const index = this.printers.findIndex((p) => p.id === this.editingPrinter?.id);
        if (index !== -1) this.printers[index] = response.data;
        this.editingPrinter = null;
      } catch (error) {
        console.error("Ошибка сохранения изменений:", error);
      }
    },
    cancelEdit() {
      this.editingPrinter = null;
    },
    isPrinterBusy(printer: Printer) {
      return printer.plastic !== null || printer.isPrinting;
    },
  },
  async mounted() {
    await this.fetchPrinters();
  },
};
</script>



<style scoped>
.printers-page {
  font-family: sans-serif;
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

h2 {
  color: red;
  text-align: center;
  margin-bottom: 30px;
}

h3 {
  color: red;
  margin-bottom: 30px;
  font-size: 25px;
}

header{
  text-align: center;
  margin-bottom: 20px;
}

.empty-message {
  text-align: center;
  font-size: 18px;
  color: #888;
}

.printer-list {
  list-style-type: none;
  padding: 0;
}

.printer-list li {
  border: 3px solid #000000;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 400px;
  width: 100%;
  background-color: #a7a9ae;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.printer-list li.busy {
  background-color: #ecd3d3;
  font-size: 18px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  width: 100%;
}

.submit {
  width: 100%;
  padding: 10px;
  background-color: #0f0675;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

button {
  margin-top: 15px;
  margin-bottom: 10px;
  width: 100%;
  padding: 10px;
  background-color: #0f0675;
  color: white;
  border: none;
  cursor: pointer;
  font-size: 16px;
}

button:disabled {
  background-color: #0f0675;
  cursor: not-allowed;
}

.warning {
  color: red;
  font-size: 16px;

}

.form-container {
  margin-top: 30px;
  max-width: 390px;
  width: 100%;
  margin: 20px auto;
  padding: 20px;
  border: 3px solid #000000;
  border-radius: 10px;
  background-color: #ffffff;
}

input {
  margin-bottom: 15px;
  padding: 8px;
  font-size: 16px;
  border: px solid #000000;
  width: 95%;
}

button {
  width: 97%;
  padding: 10px;
  margin-right: 10px;
  background-color: #0f0675;
  color: white;
  border: none;
  cursor: pointer;
  border-radius: 5px;
}

button:hover {
  background-color: #007bff;
  color: white;
  border: none;
  cursor: pointer;
}

.error-message {
  color: red;
  font-size: 14px;
  margin-top: 0;
}

.invalid {
  border-color: red;
}

button[type="button"] {
  background-color: #ff0019;
  margin-top: 10px;
  width: 100%;
}

button[type="button"]:hover {
  background-color: #ff5a6a;
}

.printer-list {
  list-style-type: none;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 0;
  font-size: 18px;
}

form label {
  display: flex;
  margin-bottom: 10px;
  font-weight: bold;
  color: #003e80;
  margin-top: 10px;
}

form input {
  margin-bottom: 15px;
  padding: 8px;
  font-size: 16px;
  width: 95%;
}

.error-message {
  color: red;
  font-size: 12px;
  margin-top: -10px;
  margin-bottom: 10px;
}

</style>
