import { isCSFloatUrl } from '@/config/marketplace'
import { ref, onMounted, computed } from 'vue'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faDiscord } from '@fortawesome/free-brands-svg-icons'
import { API_URL } from '@/config/environment'
import skinsJson from '@/assets/converted-skins.json'
import skinPlaceholder from '@/assets/SkinPlaceholder.svg'

library.add(faDiscord)

interface ApiTopDeal {
  source: string
  external_id: string
  item_name: string
  item_image_url: string
  item_url: string
  float: number | null
  sale_price: number
  item_price: number
  discount_percentage: number
  timestamp?: string
}

export interface TopDeal {
  source: string
  externalId: string
  name: string
  imageUrl: string | null
  itemUrl: string
  float: number | null
  salePrice: number
  itemPrice: number
  discountPercentage: number
  timestamp: string | null
}

interface TopDealsResponse {
  topDeals: ApiTopDeal[]
}

interface SkinDatasetItem {
  market_hash_name: string
  image_url: string
  phase?: string
}

const getImageLookupName = (itemName: string): string => {
  return itemName
    .trim()
    .replace(/^★\s*StatTrak™\s+/i, '★ ')
    .replace(/^StatTrak™\s+/i, '')
    .replace(/^Souvenir\s+/i, '')
    .toLowerCase()
}

const getImageFromDataset = (
  skinImageMap: Map<string, string>,
  itemName: string
): string | null => {
  return skinImageMap.get(getImageLookupName(itemName)) ?? null
}

export function initLandingPage() {
  const topDeals = ref<TopDeal[]>([])
  const isLoadingDeals = ref(true)

  const failed = ref(false)
  const updatedAt = ref('')
  const sortColumns = [
    { key: 'itemPrice', label: 'Base price' },
    { key: 'salePrice', label: 'Deal price' },
    { key: 'discountPercentage', label: 'Discount' },
    { key: 'timestamp', label: 'Spotted' }
  ] as const
  type SortKey = (typeof sortColumns)[number]['key']
  const order = ref<SortKey | null>(null)
  const ascending = ref(false)
  const sortBy = (key: SortKey) => {
    ascending.value =
      order.value === key ? !ascending.value : key === 'salePrice' || key === 'itemPrice'
    order.value = key
  }
  const setMobileOrder = (event: Event) => {
    const [key, direction] = (event.target as HTMLSelectElement).value.split('-')
    order.value = sortColumns.find((column) => column.key === key)?.key ?? null
    ascending.value = direction === 'asc'
  }
  const visibleDeals = computed(() => {
    const rows = topDeals.value.slice()
    const key = order.value
    if (!key) return rows
    const value = (deal: TopDeal) =>
      key === 'timestamp' ? Date.parse(deal.timestamp || '') || 0 : Math.abs(deal[key])
    return rows.sort((a, b) => (value(a) - value(b)) * (ascending.value ? 1 : -1))
  })

  const skinImageMap = new Map<string, string>(
    (skinsJson as SkinDatasetItem[]).map((skin) => {
      return [getImageLookupName(skin.market_hash_name), skin.image_url]
    })
  )

  const formatDiscount = (discount: number): string => {
    return `-${Math.abs(discount).toFixed(1)}%`
  }

  const formatPrice = (price: number): string => '$' + price.toFixed(2)

  const formatSavings = (deal: TopDeal): string => {
    const savings = deal.itemPrice - deal.salePrice

    if (savings <= 0) {
      return ''
    }

    return `Save ${formatPrice(savings)}`
  }

  const formatDealDate = (timestamp: string | null): string => {
    if (!timestamp) {
      return '-'
    }

    const date = new Date(timestamp)

    if (Number.isNaN(date.getTime())) {
      return timestamp
    }

    return date.toDateString() === new Date().toDateString()
      ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  const getConditionFromFloat = (float: number | null): string => {
    if (float === null || Number.isNaN(float)) {
      return '-'
    }

    if (float < 0.07) {
      return 'Factory New'
    }

    if (float < 0.15) {
      return 'Minimal Wear'
    }

    if (float < 0.38) {
      return 'Field-Tested'
    }

    if (float < 0.45) {
      return 'Well-Worn'
    }

    return 'Battle-Scarred'
  }

  const openDeal = (itemUrl: string): void => {
    window.open(itemUrl, '_blank', 'noopener,noreferrer')
  }

  const onImageError = (event: Event): void => {
    const img = event.target as HTMLImageElement
    img.onerror = null
    img.src = skinPlaceholder
  }

  const fetchTopDeals = async (): Promise<void> => {
    isLoadingDeals.value = true
    failed.value = false
    try {
      const response = await fetch(`${API_URL}/getTopDeals`, {
        method: 'GET',
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Failed to fetch top deals')
      }

      const data: TopDealsResponse = await response.json()

      topDeals.value = data.topDeals
        .filter(
          (deal) => deal.source?.trim().toLowerCase() === 'csfloat' && isCSFloatUrl(deal.item_url)
        )
        .map((deal) => {
          return {
            source: 'CSFloat',
            externalId: deal.external_id,
            name: deal.item_name,
            imageUrl: getImageFromDataset(skinImageMap, deal.item_name) || deal.item_image_url,
            itemUrl: deal.item_url,
            float: deal.float,
            salePrice: deal.sale_price,
            itemPrice: deal.item_price,
            discountPercentage: deal.discount_percentage,
            // SQLite CURRENT_TIMESTAMP is UTC and has no offset. Preserve ISO timestamps.
            timestamp:
              deal.timestamp?.replace(
                /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/,
                '$1T$2Z'
              ) ?? null
          }
        })

      updatedAt.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      try {
        window.localStorage.setItem('topDeals', JSON.stringify(topDeals.value))
      } catch {
        // Storage can be unavailable even when the listings loaded successfully.
      }
    } catch (error) {
      failed.value = true
      console.error('Error fetching top deals:', error)
    } finally {
      isLoadingDeals.value = false
    }
  }

  onMounted(fetchTopDeals)

  return {
    updatedAt,
    sortColumns,
    order,
    ascending,
    sortBy,
    setMobileOrder,
    failed,
    visibleDeals,
    isLoadingDeals,
    fetchTopDeals,
    formatPrice,
    formatDiscount,
    formatSavings,
    formatDealDate,
    getConditionFromFloat,
    openDeal,
    skinPlaceholder,
    onImageError
  }
}
