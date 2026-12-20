<template>
  <section class="auth-page">
    <Navbar :rightItems="[{ name: 'Register', path: '/register' }]" />
    <main>
      <h1 class="main-title">Log in to BlueGemBot</h1>

      <p>
        Send "/login" to
        <a href="https://discord.gg/kWGfK6St4m" target="_blank" rel="noopener noreferrer"
          >BlueGemBot on Discord</a
        >
        for your login token.
      </p>
      <form class="registration-form" @submit.prevent="handleSubmit">
        <fieldset>
          <div class="form-group">
            <label for="OTP">Your login token</label>
            <input
              type="password"
              id="OTP"
              v-model="form.OTL"
              required
              placeholder="Enter login token"
              minlength="7"
              maxlength="7"
            />
          </div>

          <button type="submit" class="register-button">Log in</button>

          <p>Don’t have an account? <router-link to="/register">Register</router-link></p>

          <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
        </fieldset>
      </form>
    </main>
  </section>
</template>

<script setup lang="ts">
import { useRegistrationForm } from './loginPage'
const { form, errorMessage, handleSubmit } = useRegistrationForm()
</script>

<style src="../userRegisterPage/RegisterPage.css"></style>
