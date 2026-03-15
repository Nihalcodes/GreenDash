import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../services/api"; 

// 1. Add to Cart (MUST have 'export')
export const addToCart = createAsyncThunk(
  "cart/add",
  async ({ plantId, quantity }, thunkAPI) => {
    try {
      const response = await axios.post(`/cart/add/${plantId}/${quantity}`);
      return response.data; 
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Error adding to cart");
    }
  }
);

// 2. Get Cart (MUST have 'export')
export const getCart = createAsyncThunk("cart/get", async (_, thunkAPI) => {
  try {
    const response = await axios.get("/cart/");
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Error fetching cart");
  }
});

// 3. Remove Item (MUST have 'export')
export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (plantId, thunkAPI) => {
    try {
      await axios.delete(`/cart/remove/${plantId}`);
      return plantId; 
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Error removing item");
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: null,
    isLoading: false,
    isError: false,
    message: "",
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCart.pending, (state) => { state.isLoading = true; })
      .addCase(getCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.cart = action.payload;
      })
      .addCase(getCart.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.cart = action.payload; 
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
         if (state.cart && state.cart.products) {
            state.cart.products = state.cart.products.filter(
                (item) => item.plant.plantId !== action.payload
            );
         }
      });
  },
});

export default cartSlice.reducer;