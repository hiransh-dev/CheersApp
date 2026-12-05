<template>
  <div class="desktop_container w-100">
    <!-- HEADER CARDS: SEARCH, SELECT SEATING etc -->
    <!-- <AppHeaderCards> </AppHeaderCards> -->
    <!-- SET SUB CATEGORY, HEADER CARD-->
    <div v-if="this.$route.params.category === 'drinks'">
      <v-chip
        :key="subType"
        class="mx-1 my-1"
        size="x-large"
        @click="selectedSubCategory(subType)"
        :color="setSubCategory === '' ? '#F8BBD0' : undefined"
        :variant="setSubCategory === '' ? 'flat' : 'outlined'"
        elevation="3"
      >
        All
      </v-chip>
      <v-chip
        v-for="subType of subcategory"
        :key="subType"
        class="mx-1 my-1"
        size="x-large"
        :color="setSubCategory === subType ? '#F8BBD0' : undefined"
        :variant="setSubCategory === subType ? 'flat' : 'outlined'"
        @click="selectedSubCategory(subType)"
        elevation="3"
      >
        {{ subType }}
      </v-chip>
    </div>
    <!-- MENU PANELS -->
    <v-expansion-panels class="my-4" v-model="openPanel">
      <v-expansion-panel
        v-for="menuItem of cartStore.menuItems"
        :key="menuItem._id"
        :value="menuItem._id"
        rounded="lg"
        elevation="3"
      >
        <v-badge
          icon="mdi-exclamation-thick"
          color="red-darken-3"
          class="w-100 mb-4"
          style="position: absolute"
          v-if="menuItem.outofstock === true"
        >
        </v-badge>
        <v-badge
          color="#1E162B"
          class="w-100 mb-4"
          style="position: absolute"
          v-if="menuItem.quantity !== 0 && menuItem.outofstock === false"
          :content="menuItem.quantity"
          elevation="6"
        >
        </v-badge>
        <v-expansion-panel-title :color="openPanel === menuItem._id ? '#FFF0F4' : undefined">
          <div class="w-100 d-flex flex-row justify-space-between align-center">
            <div class="d-flex flex-column w-75">
              <label class="text-h6 site_font align-center d-flex">
                <span class="font-weight-bold">{{ menuItem.title }}</span>
                <v-chip class="mx-2" color="" v-if="setSubCategory === '' && menuItem.subcategory">
                  {{ menuItem.subcategory }}
                </v-chip>
              </label>
              <label class="mt-2 site_font">{{ menuItem.desc }}</label>
              <div></div>
            </div>
            <label class="text-h6 site_font mx-2" style="flex-wrap: nowrap"
              >£ {{ menuItem.price }}</label
            >
          </div>
        </v-expansion-panel-title>
        <v-expansion-panel-text v-if="menuItem.outofstock === true">
          <v-card class="d-flex flex-row align-center justify-end bg-transparent" elevation="0">
            <label>Out of Stock!</label>
          </v-card>
        </v-expansion-panel-text>

        <v-expansion-panel-text v-if="menuItem.outofstock === false">
          <v-card class="d-flex flex-row align-center justify-end bg-transparent" elevation="0">
            <v-chip class="mx-1 my-1" size="x-large" v-if="menuItem.quantity === 0">
              <v-btn class="ma-2" variant="plain" @click="addingToCart(menuItem._id)" icon>
                <v-icon>mdi-plus</v-icon> Add
              </v-btn>
            </v-chip>
            <v-chip class="mx-1 my-1" v-else size="x-large">
              <v-btn variant="plain" @click="removingFromCart(menuItem._id)" icon>
                <v-icon color="red">mdi-minus</v-icon>
              </v-btn>
              <label class="text-h6 site_font">{{ menuItem.quantity }}</label>
              <v-btn variant="plain" @click="addingToCart(menuItem._id)" icon>
                <v-icon color="green">mdi-plus</v-icon>
              </v-btn>
            </v-chip>
          </v-card>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script>
// import AppHeaderCards from "@/components/AppHeaderCards.vue";
import { mapStores } from "pinia";
import useCartStore from "@/stores/cart";

export default {
  name: "MenuView",
  data() {
    return {
      /* Make *category/subcategory dynamic later */
      subcategory: ["Beers", "World Beers", "Ale", "Whiskey", "Vodka", "Rum"],
      setSubCategory: "",
      dialogCategory: false,
      category: this.$route.params.category,
      subType: "",
      openPanel: ""
    };
  },
  methods: {
    selectedSubCategory(selected) {
      this.dialogCategory = false;
      if (selected) {
        this.setSubCategory = selected;
        this.cartStore.menuItems = this.cartStore.menu.filter((item) => {
          return item.subcategory === selected;
        });
      } else {
        this.setSubCategory = "";
        this.cartStore.menuItems = this.cartStore.menu.filter((item) => {
          return item.category === this.cartStore.category;
        });
      }
    },
    addingToCart(id) {
      this.cartStore.addToCart(id);
    },
    removingFromCart(id) {
      this.cartStore.removeFromCart(id);
    },
    checkPanelBadge() {}
  },
  computed: {
    ...mapStores(useCartStore)
  },
  mounted() {
    this.cartStore.fetchMenu(this.category);
  },
  updated() {
    if (this.category !== this.$route.params.category) {
      this.category = this.$route.params.category;
      this.cartStore.fetchMenu(this.$route.params.category);
      this.setSubCategory = "";
    }
  },
  components: {
    // AppHeaderCards
  }
};
</script>

<style scoped></style>
