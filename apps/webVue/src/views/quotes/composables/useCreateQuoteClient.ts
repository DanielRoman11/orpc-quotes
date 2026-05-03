import { orpc } from "@/lib/orpc";
import { getErrorMessage } from "@/utils/common";
import type {
  Client,
  CreateClientInput,
  CreateQuoteInput,
} from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, ref, watch, type Ref } from "vue";
import { toast } from "vue-sonner";

export function useCreateQuoteClient(form: Ref<CreateQuoteInput>) {
  const queryClient = useQueryClient();
  const clientInput = ref("");
  const clientSuggestions = ref<Client[]>([]);
  const showClientDropdown = ref(false);
  const clientLoading = ref(false);
  const clientLocked = ref(false);
  const clientSearchTerm = ref("");
  const clientSearchTimeout = ref<ReturnType<typeof setTimeout> | null>(null);
  const clientSearchRequestId = ref(0);

  const showClientModal = ref(false);
  const createClientForm = ref<CreateClientInput>({
    companyName: "",
    personType: "company",
  });
  watch(
    createClientForm,
    (newValue) => {
      console.log("Nuevo Cliente:", JSON.stringify(newValue, null, 2));
    },
    { deep: true },
  );
  const createClientLoading = ref(false);
  const createClientError = ref<string | null>(null);

  const clientSuggestionsQuery = useQuery(
    computed(() => {
      return orpc.client.suggestions.queryOptions({
        input: { companyName: clientSearchTerm.value },
        queryKey: [orpc.client.suggestions.key, clientSearchTerm.value],
        enabled: false,
      });
    }),
  );

  watch(
    () => clientSuggestionsQuery.data.value,
    (result) => {
      if (clientSearchTerm.value && result) {
        clientSuggestions.value = result as Client[];
      }
    },
    { immediate: true },
  );

  watch(
    () => form.value.client.companyName,
    (val) => {
      clientInput.value = val;
    },
    { immediate: true },
  );

  function onClientInput(e: Event | string) {
    const val =
      typeof e === "string" ? e : (e.target as HTMLInputElement).value;

    clientInput.value = val;
    form.value.client.companyName = val;
    form.value.client.id = undefined;
    clientLocked.value = false;

    if (clientSearchTimeout.value) {
      clearTimeout(clientSearchTimeout.value);
    }

    if (!val || val.length < 2) {
      clientSuggestions.value = [];
      showClientDropdown.value = false;
      clientLoading.value = false;
      return;
    }

    clientLoading.value = true;

    clientSearchTimeout.value = setTimeout(async () => {
      const requestId = ++clientSearchRequestId.value;
      try {
        clientSearchTerm.value = val;
        await Promise.resolve();

        const { data } = await clientSuggestionsQuery.refetch();

        if (requestId === clientSearchRequestId.value) {
          clientSuggestions.value = (data ?? []) as Client[];
          showClientDropdown.value = true;
        }
      } catch {
        if (requestId === clientSearchRequestId.value) {
          clientSuggestions.value = [];
          showClientDropdown.value = true;
        }
      } finally {
        if (requestId === clientSearchRequestId.value) {
          clientLoading.value = false;
        }
      }
    }, 600);
  }

  function selectClientSuggestion(suggestion: Client) {
    form.value.client.companyName = suggestion.companyName;
    form.value.client.id = suggestion.id;
    clientInput.value = suggestion.companyName;
    showClientDropdown.value = false;
    clientLocked.value = true;
  }

  function setSelectedClient(
    client: Pick<Client, "id" | "companyName"> | null | undefined,
  ) {
    clientLocked.value = Boolean(client?.id);
    clientInput.value = client?.companyName ?? "";
  }

  function cancelClientSelection() {
    form.value.client.id = undefined;
    clientLocked.value = false;
  }

  function onClientFocus() {
    if (clientSuggestions.value.length > 0) showClientDropdown.value = true;
  }

  function onClientBlur() {
    setTimeout(() => {
      showClientDropdown.value = false;
    }, 200);
  }

  function openClientModal() {
    showClientModal.value = true;
    createClientForm.value = { companyName: "", personType: "company" };
    createClientError.value = null;
  }

  const createClientMutation = useMutation(
    orpc.client.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["clients-list"] });
      },
    }),
  );

  async function createClientFromModal() {
    createClientLoading.value = true;
    createClientError.value = null;
    try {
      const newClient = (await createClientMutation.mutateAsync(
        createClientForm.value,
      )) as Client;
      selectClientSuggestion(newClient);
      showClientModal.value = false;
      toast.success("Client Created", {
        description: `The client ${newClient.companyName} has been created successfully.`,
      });
    } catch (error) {
      toast.error("Error creating client", {
        description: `There was an error creating the client. Please try again. ${getErrorMessage(error)}`,
      });
      createClientError.value = getErrorMessage(error);
    } finally {
      createClientLoading.value = false;
    }
  }

  function updateCreateClientForm(value: CreateClientInput) {
    createClientForm.value = value;
  }

  return {
    clientInput,
    clientSuggestions,
    showClientDropdown,
    clientLoading,
    clientLocked,
    onClientInput,
    selectClientSuggestion,
    setSelectedClient,
    cancelClientSelection,
    onClientFocus,
    onClientBlur,
    showClientModal,
    openClientModal,
    closeClientModal: () => (showClientModal.value = false),
    createClientForm,
    updateCreateClientForm,
    createClientLoading,
    createClientError,
    createClientFromModal,
  };
}
