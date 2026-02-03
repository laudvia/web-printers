<template>
  <div class="plastics-page">
    <header>
      <h1>Список пластиков</h1>
    </header>

    <main>

      <div class="add-plastic-form">
        <form @submit.prevent="addPlastic" class="add-plastic-form">
          <h2>Добавить новый пластик</h2>

          <div class="form-group">
            <label for="material" class="form-label">Материал</label>
            <input
              id="material"
              v-model="newPlastic.material"
              type="text"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label for="length" class="form-label">Длина (мм)</label>
            <input
              id="length"
              v-model.number="newPlastic.length"
              type="number"
              class="form-input"
              :class="{ 'invalid-input': lengthError }"
              required
              @input="validateLength"
            />
            <p v-if="lengthError" class="error-message">
              Длина не может быть отрицательной!
            </p>
          </div>

          <div class="form-group">
            <label for="color" class="form-label">Цвет</label>
            <select id="color" v-model="newPlastic.color" required class="form-input">
              <option disabled value="">Выберите цвет</option>
              <option v-for="color in colorOptions" :key="color" :value="color">
                {{ color }}
              </option>
            </select>
          </div>

          <button type="submit" :disabled="lengthError" class="submit-button">Добавить</button>

        </form>
      </div>

      <div v-if="plastics.length === 0" class="empty-message">
        <p>Список пластиков пуст. Добавьте новый пластик.</p>
      </div>

      <div v-else>
        <ul class="plastic-list">
          <li
            v-for="plastic in plastics"
            :key="plastic.id"
            :class="{ busy: isPlasticInUse(plastic) }"
            :style="{ borderColor: isPlasticInUse(plastic) ? '#f00' : '' }"
          >
            <div class="plastic-info">
              <h2>{{ plastic.material }}</h2>
              <p>Цвет: <span :style="{ color: plastic.color.toLowerCase() }">{{ plastic.color }}</span></p>
              <p>Оставшаяся длина: {{ plastic.length }} мм</p>
            </div>

            <div class="actions">
              <button
                @click="deletePlastic(plastic)"
                :disabled="isPlasticInUse(plastic)"
              >
                Удалить
              </button>
              <p v-if="isPlasticInUse(plastic)" class="warning">
                Этот пластик используется. Освободите принтер, чтобы удалить.
              </p>
            </div>
          </li>
        </ul>
      </div>

    </main>
  </div>
</template>

<script lang="ts">
import axios from "axios";
import type { Plastic } from "@/modules/interfaces/IPlastic";

type Color = "Красный" | "Синий" | "Зелёный" | "Жёлтый" | "Чёрный";

export default {
  data() {
    return {
      plastics: [] as Plastic[],
      newPlastic: {
        material: "",
        length: null,
        color: "" as Color,
        printerId: null,
      },
      colorOptions: ["Красный", "Синий", "Зелёный", "Жёлтый", "Чёрный"] as Color[],
      apiUrl: "http://localhost:3000/plastics",
      lengthError: false,
    };
  },
  methods: {
    isPlasticInUse(plastic: Plastic) {
      return plastic.printerId !== null;
    },
    async fetchPlastics() {
      try {
        const response = await axios.get(this.apiUrl);
        this.plastics = response.data;
      } catch (error) {
        console.error("Ошибка загрузки пластиков:", error);
      }
    },
    async addPlastic() {
      try {
        const newPlastic = {
          material: this.newPlastic.material,
          length: this.newPlastic.length,
          color: this.newPlastic.color,
          printerId: null,
        };
        const response = await axios.post(this.apiUrl, newPlastic);
        this.plastics.push(response.data);
        this.newPlastic = { material: "", length: null, color: "" as Color, printerId: null };
        this.lengthError = false;
      } catch (error) {
        console.error("Ошибка добавления пластика:", error);
      }
    },
    async deletePlastic(plastic: Plastic) {
      try {
        if (this.isPlasticInUse(plastic)) {
          alert("Пластик используется в принтере. Освободите его, чтобы удалить.");
          return;
        }
        await axios.delete(`${this.apiUrl}/${plastic.id}`);
        this.plastics = this.plastics.filter((p) => p.id !== plastic.id);
      } catch (error) {
        console.error("Ошибка удаления пластика:", error);
      }
    },
    validateLength() {
      if (this.newPlastic.length !== null && this.newPlastic.length < 0) {
        this.lengthError = true;
        this.newPlastic.length = null;
      } else {
        this.lengthError = false;
      }
    },
  },
  async mounted() {
    await this.fetchPlastics();
  },
};
</script>



<style scoped>
.plastics-page {
  font-family: sans-serif;
  padding: 20px;
  background-color: #ffffff;
  text-align: center;
  color: #000000;
}

.plastic-list {
  list-style-type: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #000000;
  font-size: 18px;
}

.plastic-list li {
  border: 3px solid #878787;
  border-radius: 10px;
  padding: 15px;
  margin-bottom: 10px;
  width: 400px;
  background-color: #a7a9ae;
  transition: background-color 0.3s ease;
  color: #000000;
}

.plastic-list li.busy {
  background-color: #f9dcdc;
}

.plastic-list li button:disabled {
  background-color: #ff0000;
  cursor: not-allowed;
  padding: 10px;
  border-radius: 5px;
}

h2 {
  color: red;
}

.btn-delete {
  font-size: 15px;
}

.btn-delete:hover {
  background-color: #0056b3;
}

.actions {
  margin-top: 10px;
}

.warning {
  color: red;
  font-size: 0.9em;
}

.add-plastic-form {
  margin-top: 20px;
  color: #000000;
}

.add-plastic-form form {
  display: flex;
  flex-direction: column;
  width: 300px;
  margin: 0 auto;
  border: 3px solid #000000;
  border-radius: 10px;
  background-color: #ffffff;
  max-width: 390px;
  width: 100%;
  padding: 20px;
}


.add-plastic-form input {
  margin-bottom: 10px;
  padding: 8px;
  font-size: 16px;
  width: 95%;
}

.add-plastic-form select,
.add-plastic-form button {
  margin-bottom: 10px;
  padding: 10px;
  font-size: 16px;
  color: #000000;
}

.add-plastic-form button,
.actions>button {
  background-color: #0f0675;
  color: white;
  border: none;
  cursor: pointer;
  padding: 10px;
  border-radius: 5px;
  margin-top: 20px;
}

.add-plastic-form button:hover {
  background-color: #0056b3;
}

.error-message {
  color: red;
  font-size: 0.9em;
  margin-top: -4px;
}

form label {
  display: flex;
  margin-bottom: 10px;
  font-weight: bold;
  color: #003e80;
  margin-top: 15px;
}


form select {
  margin-bottom: 15px;
  padding: 8px;
  font-size: 14px;
  width: 100%;
}

.error-message {
  color: red;
  font-size: 12px;
  margin-top: -10px;
  margin-bottom: 10px;
  display: block;
}

</style>
