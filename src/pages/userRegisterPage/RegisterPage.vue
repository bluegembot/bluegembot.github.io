<template>
  <section class="auth-page">
    <Navbar :rightItems="[{ name: 'Login', path: '/login' }]" />
    <main>
      <h1 class="main-title">Create your account</h1>

      <p>
        Send "/register" to
        <a href="https://discord.gg/kWGfK6St4m" target="_blank" rel="noopener noreferrer"
          >BlueGemBot on Discord</a
        >
        for your one-time password.
      </p>
      <form class="registration-form" @submit.prevent="handleSubmit">
        <fieldset>
          <div class="form-group">
            <label for="userName">Username</label>
            <input
              type="text"
              id="userName"
              maxlength="25"
              v-model="form.userName"
              required
              placeholder="Enter username"
            />
          </div>

          <div class="form-group">
            <label for="OTP">One-time password</label>
            <input
              type="password"
              id="OTP"
              v-model="form.OTP"
              required
              placeholder="Enter six-digit code"
              pattern="\d{6}"
              minlength="6"
              maxlength="6"
            />
          </div>

          <button type="submit" class="register-button">Register</button>

          <p>Already have an account? <router-link to="/login">Log in</router-link></p>

          <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>
        </fieldset>
      </form>
    </main>
  </section>
</template>

<script setup lang="ts">
import { useRegistrationForm } from './RegisterPage'
const { form, errorMessage, handleSubmit } = useRegistrationForm()
</script>

<style src="./RegisterPage.css"></style>
