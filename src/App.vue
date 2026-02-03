<template>
  <div>
    <header>
      <nav>
        <router-link class="link" to="/">Главная</router-link>
        <router-link class="link" to="/printers">Принтеры</router-link>
        <router-link class="link" to="/plastics">Пластики</router-link>
        <router-link class="link" to="/models">Модели</router-link>
      </nav>
    </header>
    <router-view />
    <footer>
      <h3 class="fio">Шмелев Андрей Павлович 231-322</h3></footer>
  </div>
</template>

<style scoped>
.link {
  color: rgb(30, 0, 255);
}

.link:hover{
  color: rgb(0, 0, 0);
  text-decoration: underline;
}

nav{
  display: flex;
  flex-direction: row;
  gap: 50px;
  margin: 20px 10px;
  justify-content: center;
  font-size: 20px;
  font-family: sans-serif;
}

nav > a{
  text-decoration: none;

}

.fio {
  font-size: 25px;
  font-family: sans-serif;
  text-align: center;
}
</style>
