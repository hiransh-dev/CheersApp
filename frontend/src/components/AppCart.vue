<template>
  <div class="sticky my-4 pa-2 desktop_container w-100 d-flex flex-column">
    <v-slide-y-reverse-transition>
      <!-- <v-btn class="bg-green-darken-4" @click="pageStore.dialogCart = true" size="x-large" icon>
          <v-icon>mdi-cart</v-icon>
        </v-btn> -->
      <v-btn
        block
        class="site_font btn_font px-5"
        rounded="lg"
        size="x-large"
        color="#1E162B"
        @click="pageStore.dialogCart = true"
        v-if="cartStore.totalItemsCounter !== 0"
      >
        <div class="d-flex justify-space-between align-center w-100">
          <span class="d-flex align-center">
            {{ cartStore.totalItemsCounter }} Items
            <v-icon>mdi-circle-small</v-icon>
            £ {{ cartStore.cartTotal }}
          </span>
          <span>
            <v-icon>mdi-cart-outline</v-icon>
            VIEW ORDER
          </span>
        </div>
      </v-btn>
    </v-slide-y-reverse-transition>
  </div>
  <!-- CART DIALOG WINDOW -->
  <v-dialog
    v-model="pageStore.dialogCart"
    fullscreen
    :scrim="false"
    transition="dialog-bottom-transition"
  >
    <v-card class="container d-flex flex-column h-100">
      <v-toolbar class="bg-green-darken-4" dark>
        <v-toolbar-title class="site_font">Cart</v-toolbar-title>
        <v-spacer></v-spacer>
        <v-toolbar-items>
          <v-btn icon dark @click="pageStore.dialogCart = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar-items>
      </v-toolbar>
      <label class="site_font text-h4 text-center ma-5">Confirm your order?</label>
      <div class="desktop_container w-100">
        <v-expansion-panels class="px-2">
          <v-expansion-panel
            class="bg-grey-lighten-1"
            v-for="menuItem of cartStore.menu"
            :key="menuItem._id"
            rounded="lg"
            elevation="6"
          >
            <div
              v-if="
                cartStore.cartItems.filter((cartItem) => cartItem.id === menuItem._id).length === 1
              "
            >
              <v-badge
                color="blue-darken-3"
                class="w-100 mb-4"
                style="position: absolute"
                v-if="menuItem.quantity !== 0"
                :content="menuItem.quantity"
              >
              </v-badge>

              <v-expansion-panel-title>
                <div class="w-100 d-flex flex-row justify-space-between align-center">
                  <div class="d-flex flex-column w-75">
                    <label class="text-h6 site_font">{{ menuItem.title }}</label>
                    <label class="mt-2 text-grey site_font">{{ menuItem.desc }}</label>
                  </div>
                  <label class="text-h6 site_font mx-2">£ {{ menuItem.price }}</label>
                </div>
              </v-expansion-panel-title>

              <v-expansion-panel-text>
                <v-card
                  class="d-flex flex-row align-center justify-end bg-transparent"
                  elevation="0"
                >
                  <v-btn
                    class="ma-2 bg-red"
                    @click="removingFromCart(menuItem._id, menuItem.quantity)"
                    elevation="4"
                    icon
                  >
                    <v-icon>mdi-minus-thick</v-icon>
                  </v-btn>
                  <label class="mx-2 text-h6 site_font">{{ menuItem.quantity }}</label>
                  <v-btn
                    class="ma-2 bg-green"
                    @click="addingToCart(menuItem._id, menuItem.quantity)"
                    elevation="4"
                    icon
                  >
                    <v-icon>mdi-plus-thick</v-icon>
                  </v-btn>
                </v-card>
              </v-expansion-panel-text>
            </div>
          </v-expansion-panel>
        </v-expansion-panels>
        <label class="ma-2 text-h6 float-right site_font"
          >{{ cartStore.totalItemsCounter }} Items
          <v-icon>mdi-circle-small</v-icon>
          Total: £ {{ cartStore.cartTotal }}</label
        >
        <div class="sticky my-4 pa-2 desktop_container w-100 d-flex flex-column">
          <v-btn
            @click="checkout()"
            class="bg-blue-darken-3 w-100 site_font btn_font"
            size="x-large"
            rounded="lg"
            elevation="12"
          >
            Checkout
          </v-btn>
        </div>
      </div>
    </v-card>
  </v-dialog>
  <v-dialog v-model="dialogConfirm" fullscreen>
    <v-card class="w-100 h-100 bg-white">
      <div class="w-100 h-100 d-flex flex-column align-center justify-center">
        <v-icon color="green-darken-3" size="x-large">mdi-cart-check</v-icon>
        <label class="site_font text-h4 ma-5">Your order has been placed!</label>
      </div>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapStores } from "pinia";
import useCartStore from "@/stores/cart";
import usePageStore from "@/stores/page";
import useOrdersStore from "@/stores/orders";

export default {
  data() {
    return {
      dialogConfirm: false
    };
  },
  methods: {
    addingToCart(id) {
      this.cartStore.addToCart(id);
    },
    removingFromCart(id) {
      this.cartStore.removeFromCart(id);
    },
    async checkout() {
      if (!this.pageStore.setTable || this.pageStore.setTable === 0) {
        this.pageStore.setGlobalSnackbar("Uh oh!", "Table Number not selected");
      } else {
        const orderCheckoutStatus = await this.cartStore.placeOrder(this.pageStore.setTable);
        if (orderCheckoutStatus.id) {
          // this.pageStore.setGlobalSnackbar("Order Status", "Order has been placed.");
          this.cartStore.clearCart();
          this.cartStore.fetchMenu();
          this.ordersStore.fetchOrders();
          this.ordersStore.fetchPendingOrders();
          this.orderConfirmAlert();
        } else {
          this.pageStore.setGlobalSnackbar("Order Status", orderCheckoutStatus);
        }
      }
    },
    orderConfirmAlertClose() {
      this.pageStore.dialogCart = false;
      this.dialogConfirm = false;
    },
    orderConfirmAlert() {
      this.dialogConfirm = true;
      setTimeout(() => {
        this.orderConfirmAlertClose();
      }, 3000);
    }
  },
  computed: {
    ...mapStores(useCartStore),
    ...mapStores(usePageStore),
    ...mapStores(useOrdersStore)
  },
  mounted() {
    this.cartStore.fetchMenu();
  }
};
</script>

<style scoped>
:deep(.v-btn__content) {
  width: 100%;
}
</style>
