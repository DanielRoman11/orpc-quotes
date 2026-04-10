import { requestJson } from "@/lib/http";
import BigNumber from "bignumber.js";
import * as Chartjs from "chart.js";
import { computed, onMounted, ref } from "vue";

type QuoteCurrency = "COP" | "USD" | "EUR";

type QuoteSummary = {
  id: string;
  createdAt: string;
  currency: QuoteCurrency;
  totalPrice: number | string;
  order?: unknown;
};

type QuotesResponse = {
  data: QuoteSummary[];
};

type StatsSnapshot = {
  totalquotes: number;
  totalorders: number;
  revenue: number;
  success: number;
  quotedusd: number;
  quotedeur: number;
  quotedcop: number;
};

type StatCard = {
  title: string;
  icon: string;
  value: {
    current: number | string;
    last: number | string;
  };
  subtitle: string;
};

type ChartModel = {
  type: "line" | "bar";
  data: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
      backgroundColor: string;
      borderColor?: string;
      fill: boolean;
      tension?: number;
    }>;
  };
  options: {
    responsive: boolean;
    plugins: {
      title: {
        display: boolean;
        text: string;
      };
      legend: {
        display: boolean;
        position: "top";
      };
    };
  };
};

const emptyStatsSnapshot = (): StatsSnapshot => ({
  totalquotes: 0,
  totalorders: 0,
  revenue: 0,
  success: 0,
  quotedusd: 0,
  quotedeur: 0,
  quotedcop: 0,
});

function toNumber(value: number | string | null | undefined) {
  if (value === null || value === undefined || value === "") return 0;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isSameMonth(date: Date, reference: Date) {
  return (
    date.getUTCFullYear() === reference.getUTCFullYear() &&
    date.getUTCMonth() === reference.getUTCMonth()
  );
}

function aggregateQuotes(quotes: QuoteSummary[]): StatsSnapshot {
  if (quotes.length === 0) return emptyStatsSnapshot();

  const aggregated = quotes.reduce<StatsSnapshot>((acc, quote) => {
    const totalPrice = toNumber(quote.totalPrice);

    acc.totalquotes += 1;
    if (quote.order) acc.totalorders += 1;
    acc.revenue += totalPrice;

    switch (quote.currency) {
      case "USD":
        acc.quotedusd += totalPrice;
        break;
      case "EUR":
        acc.quotedeur += totalPrice;
        break;
      case "COP":
      default:
        acc.quotedcop += totalPrice;
        break;
    }

    return acc;
  }, emptyStatsSnapshot());

  aggregated.success = aggregated.totalquotes
    ? Number(
        new BigNumber(aggregated.totalorders)
          .dividedBy(aggregated.totalquotes)
          .times(100)
          .toFixed(2),
      )
    : 0;

  return aggregated;
}

function buildQuotesChart(stats: StatCard[]): ChartModel {
  const totalQuotes = stats[0]?.value;
  const totalOrders = stats[1]?.value;

  return {
    type: "line",
    data: {
      labels: ["Last Month", "Current Month"],
      datasets: [
        {
          label: "Total Quotes",
          data: [toNumber(totalQuotes?.last), toNumber(totalQuotes?.current)],
          backgroundColor: "rgba(255, 206, 86, 0.4)",
          borderColor: "#FFCE56",
          fill: true,
          tension: 0.4,
        },
        {
          label: "Total Orders",
          data: [toNumber(totalOrders?.last), toNumber(totalOrders?.current)],
          backgroundColor: "rgba(54, 162, 235, 0.4)",
          borderColor: "#36A2EB",
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Quotes with Orders",
        },
        legend: {
          display: true,
          position: "top",
        },
      },
    },
  };
}

function buildCurrencyChart(
  currentStats: StatsSnapshot,
  lastMonthStats: StatsSnapshot,
): ChartModel {
  return {
    type: "bar",
    data: {
      labels: ["Last Month", "Current Month"],
      datasets: [
        {
          label: "USD",
          data: [
            Number(BigNumber(lastMonthStats.quotedusd).times(4400).toFixed(2)),
            Number(BigNumber(currentStats.quotedusd).times(4400).toFixed(2)),
          ],
          backgroundColor: "#36A2EB",
          fill: false,
        },
        {
          label: "EUR",
          data: [
            Number(BigNumber(lastMonthStats.quotedeur).times(4500).toFixed(2)),
            Number(BigNumber(currentStats.quotedeur).times(4500).toFixed(2)),
          ],
          backgroundColor: "#FFCE56",
          fill: false,
        },
        {
          label: "COP",
          data: [lastMonthStats.quotedcop, currentStats.quotedcop],
          backgroundColor: "#4BC0C0",
          borderColor: "#4BC0C0",
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: "Currency Trend in COP",
        },
        legend: {
          display: true,
          position: "top",
        },
      },
    },
  };
}

Chartjs.Chart.register(Chartjs.Title, Chartjs.Legend, Chartjs.Tooltip);

export default function useStats() {
  const quotes = ref<QuoteSummary[]>([]);
  const quotesData = ref<ChartModel>(buildQuotesChart([]));
  const currencyData = ref<ChartModel>(
    buildCurrencyChart(emptyStatsSnapshot(), emptyStatsSnapshot()),
  );

  async function fetchStats() {
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "100",
        search: "",
      });

      const data = await requestJson<QuotesResponse>(
        `/quote?${params.toString()}`,
      );
      quotes.value = data.data ?? [];
    } catch (error) {
      console.error(error);
      quotes.value = [];
    }
  }

  const currentStats = computed<StatsSnapshot>(() => {
    const now = new Date();
    return aggregateQuotes(
      quotes.value.filter((quote) =>
        isSameMonth(new Date(quote.createdAt), now),
      ),
    );
  });

  const lastMonthStats = computed<StatsSnapshot>(() => {
    const now = new Date();
    const lastMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1),
    );

    return aggregateQuotes(
      quotes.value.filter((quote) =>
        isSameMonth(new Date(quote.createdAt), lastMonth),
      ),
    );
  });

  const stats = computed<StatCard[]>(() => [
    {
      title: "Total Quotes",
      icon: "pi-shopping-cart",
      value: {
        current: currentStats.value.totalquotes,
        last: lastMonthStats.value.totalquotes,
      },
      subtitle: "Quotes",
    },
    {
      title: "Total Orders",
      icon: "pi-list",
      value: {
        current: currentStats.value.totalorders,
        last: lastMonthStats.value.totalorders,
      },
      subtitle: "Orders",
    },
    {
      title: "Revenue",
      icon: "pi-dollar",
      value: {
        current: Number(currentStats.value.revenue.toFixed(2)),
        last: Number(lastMonthStats.value.revenue.toFixed(2)),
      },
      subtitle: "Revenue",
    },
    {
      title: "Success Rate",
      icon: "pi-chart-line",
      value: {
        current: `${currentStats.value.success}%`,
        last: `${lastMonthStats.value.success}%`,
      },
      subtitle: "Success",
    },
  ]);

  const currencyTrend = computed(() => ({
    title: "Currency Trend",
    icon: "pi-chart-line",
    data: {
      dolarCurrent: Number(
        BigNumber(currentStats.value.quotedusd).times(4400).toFixed(2),
      ),
      dolarLast: Number(
        BigNumber(lastMonthStats.value.quotedusd).times(4400).toFixed(2),
      ),
      euroCurrent: Number(
        BigNumber(currentStats.value.quotedeur).times(4500).toFixed(2),
      ),
      euroLast: Number(
        BigNumber(lastMonthStats.value.quotedeur).times(4500).toFixed(2),
      ),
      copCurrent: Number(BigNumber(currentStats.value.quotedcop).toFixed(2)),
      copLast: Number(BigNumber(lastMonthStats.value.quotedcop).toFixed(2)),
    },
    subtitle: "Quoted By Currency",
  }));

  const refreshCharts = () => {
    quotesData.value = buildQuotesChart(stats.value);
    currencyData.value = buildCurrencyChart(
      currentStats.value,
      lastMonthStats.value,
    );
  };

  onMounted(async () => {
    await fetchStats();
    refreshCharts();
  });

  return {
    stats,
    currencyTrend,
    quotesData,
    currencyData,
  };
}
