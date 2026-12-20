<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <router-link to="/" class="navbar-brand" aria-label="BlueGemBot home">
        <img src="../../assets/BGBLogo.jpg" alt="BGB Logo" class="logo-img" />
        <span class="brand-name">Blue<span class="brand-accent">Gem</span>Bot</span>
      </router-link>

      <div class="navbar-menu">
        <!-- Section links (only rendered when present) -->
        <div v-if="leftItems.length" class="navbar-start">
          <template v-for="item in leftItems" :key="item.name">
            <router-link
              :to="item.path"
              class="navbar-item"
              :class="{ 'is-active': $route.path === item.path }"
            >
              {{ item.name }}
            </router-link>
          </template>
        </div>

        <slot />
        <div class="navbar-end">
          <template v-for="item in rightItems" :key="item.name">
            <router-link
              :to="item.path"
              class="navbar-item"
              :class="{
                'ghost-button': item.path === '/login',
                'cta-button': item.path !== '/login',
                'is-active': $route.path === item.path
              }"
            >
              {{ item.name }}
            </router-link>
          </template>
          <button
            v-if="leftItems.length"
            @click="toggleMenu"
            class="hamburger-button"
            :class="{ 'is-open': isMenuOpen }"
            :aria-expanded="isMenuOpen"
            aria-controls="navbar-mobile-menu"
            :aria-label="isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'"
          >
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
            <span class="hamburger-line"></span>
          </button>
        </div>
      </div>
    </div>

    <!-- Section links as a dropdown panel on mobile -->
    <transition name="mobile-menu">
      <div v-if="leftItems.length && isMenuOpen" id="navbar-mobile-menu" class="mobile-menu">
        <router-link
          v-for="item in leftItems"
          :key="item.name"
          :to="item.path"
          class="mobile-menu-item"
          :class="{ 'is-active': $route.path === item.path }"
          @click="closeMenu"
        >
          {{ item.name }}
        </router-link>
      </div>
    </transition>
  </nav>
</template>

<script>
export default {
  name: 'Navbar',
  props: {
    leftItems: {
      type: Array,
      default: () => []
    },
    rightItems: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      isMenuOpen: false
    }
  },
  watch: {
    $route() {
      this.closeMenu()
    }
  },
  methods: {
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen
    },
    closeMenu() {
      this.isMenuOpen = false
    },
    handleEscape(event) {
      if (event.key === 'Escape') {
        this.closeMenu()
      }
    }
  },
  mounted() {
    window.addEventListener('keydown', this.handleEscape)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.handleEscape)
  }
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  background: var(--bg-base);
  border-bottom: 1px solid var(--border);
  z-index: 100;
}
.navbar-inner,
.navbar-menu,
.navbar-brand,
.navbar-start,
.navbar-end {
  display: flex;
  align-items: center;
}
.navbar-inner {
  width: var(--layout);
  margin: auto;
  min-height: 66px;
  gap: 36px;
}
.navbar-menu {
  flex: 1;
  justify-content: space-between;
}
.navbar-end {
  margin-left: auto;
  gap: 22px;
}
.navbar-start {
  gap: 26px;
}
.navbar a {
  text-decoration: none;
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
}
.navbar-brand {
  gap: 9px;
}
.logo-img {
  width: 44px;
  border-radius: 50%;
}
.brand-name {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.05em;
}
.brand-accent,
.navbar a:hover,
.navbar .is-active {
  color: var(--accent);
}
.navbar-start a {
  color: var(--text-muted);
}
.navbar .cta-button {
  padding: 7px 15px;
  border-radius: 5px;
  background: var(--text);
  color: var(--accent-ink);
}
.navbar .cta-button:hover {
  background: #7ce6ff;
  color: var(--accent-ink);
}
.hamburger-button,
.mobile-menu {
  display: none;
}
@media (max-width: 950px) {
  .navbar-start {
    display: none;
  }
  .navbar-inner {
    gap: 8px;
    min-height: 64px;
    width: 94%;
  }
  .hamburger-button {
    display: grid;
    gap: 4px;
    background: none;
    border: 0;
    padding: 9px;
  }
  .hamburger-line {
    height: 2px;
    width: 19px;
    background: var(--text);
  }
  .mobile-menu {
    display: grid;
    padding: 8px 4% 18px;
    position: absolute;
    width: 100%;
    background: var(--bg-section);
    box-shadow: var(--shadow-md);
  }
  .mobile-menu-item {
    padding: 12px;
  }
  .navbar-end {
    gap: 12px;
  }
  .navbar .cta-button {
    padding: 8px 12px;
  }
  .brand-name {
    font-size: 17px;
  }
  .logo-img {
    width: 39px;
  }
  .navbar-brand {
    gap: 4px;
  }
}
@media (max-width: 420px) {
  .navbar-brand:has(+ .navbar-menu .hamburger-button) .brand-name {
    display: none;
  }
}
</style>
