<template>
  <div class="landing-page">
    <Navbar
      :rightItems="[
        { name: 'Log in', path: '/login' },
        { name: 'Register', path: '/register' }
      ]"
    >
      <div class="section-links">
        <a href="#top-deals">Top deals</a>
        <a href="#features">How it works</a>
        <a href="https://discord.com/invite/kWGfK6St4m" target="_blank" rel="noopener noreferrer">
          <font-awesome-icon :icon="['fab', 'discord']" /> Discord
        </a>
      </div>
    </Navbar>

    <main class="content-wrapper">
      <section class="intro">
        <div class="intro-copy">
          <h1>CS2 skin alerts on Discord</h1>
          <p>
            Pick a skin and set your float range. BlueGemBot checks new CSFloat listings and
            messages you when one matches.
          </p>
          <div class="intro-links">
            <router-link to="/register">Start tracking for free</router-link>
            <a href="#features">How it works</a>
          </div>
        </div>
        <figure class="alert-example">
          <figcaption>
            Example Discord alert
            <a :href="alertScreenshot" target="_blank" rel="noopener noreferrer">
              View full message <ArrowUpRight :size="14" aria-hidden="true" />
            </a>
          </figcaption>
          <div class="message">
            <img class="bot-avatar" src="@/assets/BGBLogo.jpg" alt="" />
            <div>
              <div class="message-header">
                <strong>BlueGemBot</strong>
                <span>APP</span>
                <time datetime="2026-12-17T17:17">12/17/26, 5:17 PM</time>
              </div>
              <p>🔥 New CSFloat listing found:</p>
              <p>📌 Skin: AWP | Queen's Gambit</p>
              <p>PATTERN: 527</p>
              <p>💹 Wear: 0.1254</p>
              <p>❗ Price: $86.72</p>
              <p>❕ Predicted price: $88.25</p>
              <p>📊 Discount: -1.73% | €1.53</p>
            </div>
          </div>
        </figure>
      </section>
      <section id="top-deals">
        <header class="deal-heading">
          <h2>Today’s top 10 deals</h2>
        </header>
        <div class="deal-tools">
          <span class="market-label">CSFloat listings</span>
          <label class="mobile-sort">
            <ArrowUpDown :size="16" />
            <select
              aria-label="Sort deals"
              :value="order ? order + (ascending ? '-asc' : '-desc') : ''"
              @change="setMobileOrder"
            >
              <option value="">Default order</option>
              <template v-for="column in sortColumns" :key="column.key">
                <option :value="column.key + '-desc'">{{ column.label }} ↓</option>
                <option :value="column.key + '-asc'">{{ column.label }} ↑</option>
              </template>
            </select>
          </label>
          <span class="last-refresh" role="status">{{
            isLoadingDeals ? 'Checking listings…' : updatedAt ? 'Updated ' + updatedAt : ''
          }}</span>
          <button
            class="refresh"
            title="Refresh deals"
            aria-label="Refresh deals"
            :disabled="isLoadingDeals"
            @click="fetchTopDeals"
          >
            <RefreshCw :size="16" />
          </button>
        </div>
        <p v-if="failed && visibleDeals.length" role="status" class="refresh-warning">
          Refresh failed. Showing previous results.
          <button @click="fetchTopDeals">Try again</button>
        </p>
        <div id="top-ten-deals-wrapper">
          <table id="top-ten-deals-table">
            <thead>
              <tr>
                <th colspan="2">Skin</th>
                <th>Market</th>
                <th>Condition</th>
                <th
                  v-for="column in sortColumns"
                  :key="column.key"
                  :aria-sort="
                    order === column.key ? (ascending ? 'ascending' : 'descending') : 'none'
                  "
                >
                  <button @click="sortBy(column.key)">
                    {{ column.label }}
                    <ArrowUp v-if="order === column.key && ascending" :size="13" />
                    <ArrowDown v-else-if="order === column.key" :size="13" />
                    <ArrowUpDown v-else :size="12" />
                  </button>
                </th>
                <th aria-label="Open listing"></th>
              </tr>
            </thead>
            <tbody>
              <template v-if="isLoadingDeals">
                <tr v-for="n in 10" :key="`skeleton-${n}`" class="skeleton-row" aria-hidden="true">
                  <td v-for="cell in 9" :key="cell"><span class="skeleton-bar"></span></td>
                </tr>
              </template>

              <template v-else>
                <tr
                  v-for="deal in visibleDeals"
                  :key="`${deal.source}-${deal.externalId}`"
                  class="top-deal-row"
                  role="link"
                  tabindex="0"
                  @click="openDeal(deal.itemUrl)"
                  @keydown.enter.prevent="openDeal(deal.itemUrl)"
                  @keydown.space.prevent="openDeal(deal.itemUrl)"
                >
                  <td class="thumbnail">
                    <img :src="deal.imageUrl || skinPlaceholder" @error="onImageError" alt="" />
                  </td>
                  <td class="deal-name">
                    <a :href="deal.itemUrl" target="_blank" rel="noopener noreferrer" @click.stop>
                      <span v-if="deal.name.includes(' | ')">{{ deal.name.split(' | ')[0] }}</span>
                      {{ deal.name.split(' | ').slice(-1)[0] }}
                    </a>
                  </td>
                  <td class="deal-source">{{ deal.source }}</td>
                  <td class="wear">
                    {{ getConditionFromFloat(deal.float) }}
                    <small v-if="deal.float != null">{{ deal.float.toFixed(5) }}</small>
                  </td>
                  <td class="base-price">{{ formatPrice(deal.itemPrice) }}</td>
                  <td class="deal-price">{{ formatPrice(deal.salePrice) }}</td>
                  <td class="discount" :title="formatSavings(deal)">
                    {{ formatDiscount(deal.discountPercentage) }}
                  </td>
                  <td class="date">{{ formatDealDate(deal.timestamp) }}</td>
                  <td class="open"><ArrowUpRight :size="16" /></td>
                </tr>

                <tr v-if="!visibleDeals.length" class="empty-deals-row">
                  <td colspan="9">
                    <div role="status">
                      <Radio :size="24" />
                      <strong>{{
                        failed ? 'Couldn’t load the latest deals' : 'No deals available right now'
                      }}</strong>
                      <button v-if="failed" @click="fetchTopDeals">Try again</button>
                      <span v-else>Check back soon for new listings.</span>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </section>
    </main>
    <section id="features" class="content-wrapper">
      <h2>How to set up alerts</h2>
      <div>
        <h3>Register through Discord</h3>
        <p>
          Join the <a href="https://discord.com/invite/kWGfK6St4m">BlueGemBot Discord</a> and send
          the bot <code>/register</code> in a direct message. Enter the six-digit code on the
          <router-link to="/register">registration page</router-link>. When you come back, send
          <code>/login</code> for a new sign-in token.
        </p>
        <h3>Choose a skin and its condition</h3>
        <p>
          Search for the finish you want and set a float range. For example, to track Minimal Wear
          listings for an AK-47 | Case Hardened, set the range from 0.07 to just below 0.15.
        </p>
        <h3>Get notified on Discord</h3>
        <p>
          When a CSFloat listing matches, BlueGemBot sends you a link. You can also enable the
          auto-opener to open matching listings in your browser.
        </p>
      </div>
    </section>
    <section class="community content-wrapper">
      <h2>From the community</h2>
      <div>
        <blockquote>
          “Setting up my account was smooth, and the notifications are immediate. Highly
          recommended!”
        </blockquote>
        <p>@lars2786 · BlueGemBot subscriber</p>
        <a href="https://discord.com/invite/kWGfK6St4m"
          ><font-awesome-icon :icon="['fab', 'discord']" /> Join the Discord</a
        >
      </div>
    </section>
  </div>
  <footer id="footer">
    <div class="content-wrapper">
      <nav aria-label="Support">
        <a href="mailto:bluegembot@gmail.com">bluegembot@gmail.com</a>
        <a href="https://discord.gg/RtV4zggY26">Discord support</a>
        <a href="https://www.youtube.com/@muxeyy">YouTube</a>
      </nav>
      <nav aria-label="Legal">
        <router-link to="/TOS">Terms of service</router-link>
        <router-link to="/privacy">Privacy</router-link>
        <router-link to="/refunds">Refunds</router-link>
        <router-link to="/cancellation">Cancellation</router-link>
      </nav>
      <div class="footer-bottom">
        <p>
          &copy; {{ new Date().getFullYear() }} BlueGemBot / KAAS Software Solutions. All rights
          reserved.
        </p>
        <p class="disclaimer">
          BlueGemBot connects to publicly available APIs and does not perform scraping or automated
          actions on websites.
        </p>
        <p class="trademark-disclaimer">BlueGemBot is not affiliated with CSFloat.</p>
        <p class="trademark-disclaimer">BlueGemBot is not affiliated with Valve corp / Steam.</p>
      </div>
    </div>
  </footer>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import alertScreenshot from '@/assets/discord-alert.png'
import { initLandingPage } from './LandingPage'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, Radio, RefreshCw } from '@lucide/vue'

export default defineComponent({
  name: 'LandingPage',
  components: {
    FontAwesomeIcon,
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ArrowUpRight,
    Radio,
    RefreshCw
  },
  setup: () => ({ ...initLandingPage(), alertScreenshot })
})
</script>
<style scoped src="./LandingPage.css"></style>
