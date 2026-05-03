import { client } from "@/lib/orpc";
import { getErrorMessage } from "@/utils/common";
import type { CreateQuoteInput, Product } from "@repo/contract";
import { ref, type Ref } from "vue";

type ProductListOutput = {
  data: Product[];
  total: number;
  page: number;
};

const PRODUCT_PAGE_SIZE = 10;

export function useCreateQuoteProducts(form: Ref<CreateQuoteInput>) {
  const showProductModal = ref(false);
  const productSearchInput = ref("");
  const productSearchResults = ref<Product[]>([]);
  const productSearchLoading = ref(false);
  const productSearchPage = ref(1);
  const productSearchTotal = ref(0);
  const selectedProductIdx = ref<number | null>(null);
  const createProductForm = ref({ description: "", unit: "" });
  const createProductLoading = ref(false);
  const createProductError = ref<string | null>(null);

  async function searchProduct(page = 1) {
    productSearchLoading.value = true;

    try {
      const search = productSearchInput.value.trim();
      const result: ProductListOutput = (await client.product.list({
        search: search || undefined,
        page,
        limit: PRODUCT_PAGE_SIZE,
      })) as ProductListOutput;

      productSearchPage.value = result.page;
      productSearchTotal.value = result.total;
      productSearchResults.value = result.data;

      if (!createProductForm.value.description.trim()) {
        createProductForm.value.description = search;
      }
    } catch {
      productSearchResults.value = [];
      productSearchTotal.value = 0;
    } finally {
      productSearchLoading.value = false;
    }
  }

  function openProductModal(idx: number) {
    const item = form.value.items[idx];

    selectedProductIdx.value = idx;
    productSearchInput.value = item?.product.description?.trim() ?? "";
    productSearchResults.value = [];
    productSearchPage.value = 1;
    productSearchTotal.value = 0;
    createProductForm.value = {
      description: item?.product.description?.trim() ?? "",
      unit: item?.product.unit?.trim() ?? "",
    };
    createProductError.value = null;
    showProductModal.value = true;

    void searchProduct(1);
  }

  function selectProductSuggestionInModal(suggestion: Product) {
    if (selectedProductIdx.value === null) return;

    const item = form.value.items[selectedProductIdx.value];
    if (!item) return;

    item.product.description = suggestion.description;
    item.product.unit = suggestion.unit;
    item.product.id = suggestion.id;

    showProductModal.value = false;
  }

  async function createProductFromModal() {
    const description = createProductForm.value.description.trim();
    const unit = createProductForm.value.unit.trim();

    if (!description || !unit) {
      createProductError.value =
        "Description and unit are required to create a product.";
      return;
    }

    createProductLoading.value = true;
    createProductError.value = null;

    try {
      const product = (await client.product.create({
        description,
        unit,
      })) as Product;
      selectProductSuggestionInModal(product);
    } catch (error) {
      createProductError.value = getErrorMessage(error);
    } finally {
      createProductLoading.value = false;
    }
  }

  function onProductModalPageChange(event: { page: number }) {
    void searchProduct(event.page + 1);
  }

  return {
    showProductModal,
    productSearchInput,
    productSearchResults,
    productSearchLoading,
    productSearchPage,
    productSearchTotal,
    searchProduct,
    openProductModal,
    selectProductSuggestionInModal,
    createProductForm,
    createProductLoading,
    createProductError,
    createProductFromModal,
    onProductModalPageChange,
  };
}
