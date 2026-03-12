import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Principal "mo:core/Principal";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Menu Types
  public type CategoryId = Nat;
  public type MenuItemId = Nat;

  public type Category = {
    id : CategoryId;
    name : Text;
  };

  public type MenuItem = {
    id : MenuItemId;
    name : Text;
    description : Text;
    price : Nat;
    categoryId : CategoryId;
    available : Bool;
  };

  module MenuItem {
    public func compare(item1 : MenuItem, item2 : MenuItem) : Order.Order {
      switch (Text.compare(item1.name, item2.name)) {
        case (#equal) { Text.compare(item1.description, item2.description) };
        case (order) { order };
      };
    };
  };

  // Order Types
  public type OrderId = Nat;
  public type OrderStatus = {
    #pending;
    #preparing;
    #ready;
    #delivered;
    #cancelled;
  };

  public type OrderItem = {
    menuItemId : MenuItemId;
    quantity : Nat;
    unitPrice : Nat;
  };

  public type Order = {
    id : OrderId;
    items : [OrderItem];
    totalAmount : Nat;
    paymentIntentId : Text;
    caller : Principal;
    status : OrderStatus;
  };

  public type UserProfile = {
    name : Text;
  };

  public type RestaurantUser = {
    name : Text;
    isAdmin : Bool;
  };

  // State
  let categories = Map.empty<CategoryId, Category>();
  let menuItems = Map.empty<MenuItemId, MenuItem>();
  let orders = Map.empty<OrderId, Order>();
  let users = Map.empty<Principal, RestaurantUser>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextCategoryId = 1;
  var nextMenuItemId = 1;
  var nextOrderId = 1;

  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // User Profile Management (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Menu Management
  public query func getCategories() : async [Category] {
    categories.values().toArray();
  };

  public shared ({ caller }) func addCategory(name : Text) : async Category {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add categories");
    };
    let category = {
      id = nextCategoryId;
      name;
    };
    categories.add(nextCategoryId, category);
    nextCategoryId += 1;
    category;
  };

  public shared ({ caller }) func updateCategory(id : CategoryId, name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update categories");
    };

    switch (categories.get(id)) {
      case (null) { Runtime.trap("Category does not exist") };
      case (?_) {
        let category = {
          id;
          name;
        };
        categories.add(id, category);
      };
    };
  };

  public shared ({ caller }) func deleteCategory(id : CategoryId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete categories");
    };

    if (not categories.containsKey(id)) {
      Runtime.trap("Category does not exist");
    };
    categories.remove(id);
  };

  // Menu Item Management
  public query func getMenuItems() : async [MenuItem] {
    menuItems.values().toArray().sort();
  };

  public shared ({ caller }) func addMenuItem(name : Text, description : Text, price : Nat, categoryId : CategoryId, available : Bool) : async MenuItem {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add menu items");
    };

    switch (categories.get(categoryId)) {
      case (null) { Runtime.trap("Category does not exist") };
      case (?_) {
        let menuItem = {
          id = nextMenuItemId;
          name;
          description;
          price;
          categoryId;
          available;
        };
        menuItems.add(nextMenuItemId, menuItem);
        nextMenuItemId += 1;
        menuItem;
      };
    };
  };

  public shared ({ caller }) func updateMenuItem(id : MenuItemId, name : Text, description : Text, price : Nat, categoryId : CategoryId, available : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update menu items");
    };

    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item does not exist") };
      case (?_) {
        switch (categories.get(categoryId)) {
          case (null) { Runtime.trap("Category does not exist") };
          case (?_) {
            let menuItem = {
              id;
              name;
              description;
              price;
              categoryId;
              available;
            };
            menuItems.add(id, menuItem);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteMenuItem(id : MenuItemId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete menu items");
    };

    if (not menuItems.containsKey(id)) {
      Runtime.trap("Menu item does not exist");
    };
    menuItems.remove(id);
  };

  // Orders
  public shared ({ caller }) func placeOrder(items : [OrderItem], totalAmount : Nat, paymentIntentId : Text) : async Order {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    let order = {
      id = nextOrderId;
      items;
      totalAmount;
      paymentIntentId;
      caller;
      status = #pending;
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;
    order;
  };

  public query ({ caller }) func getCallerOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let userOrders = orders.values().toArray().filter(
      func(order) {
        order.caller == caller;
      }
    );
    userOrders;
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        let updatedOrder = {
          order with
          status;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  // Stripe Payments
  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfig := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create checkout sessions");
    };
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  // User Management
  public shared ({ caller }) func registerUser(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register");
    };

    let user = {
      name;
      isAdmin = false;
    };
    users.add(caller, user);
  };

  public query ({ caller }) func getCallerRestaurantUser() : async RestaurantUser {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access user data");
    };

    switch (users.get(caller)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?user) { user };
    };
  };

  public shared ({ caller }) func makeAdmin(userPrincipal : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add new admins");
    };
    switch (users.get(userPrincipal)) {
      case (null) {
        let user = {
          name = "Admin";
          isAdmin = true;
        };
        users.add(userPrincipal, user);
      };
      case (?user) {
        let updatedUser = {
          user with
          isAdmin = true;
        };
        users.add(userPrincipal, updatedUser);
      };
    };
  };

  // Seed Data
  let seedCategories : [Category] = [
    { id = 1; name = "Starters" },
    { id = 2; name = "Mains" },
    { id = 3; name = "Desserts" },
  ];

  let seedMenuItems : [MenuItem] = [
    // Starters
    { id = 1; name = "Soup"; description = "Warm bowl"; price = 500; categoryId = 1; available = true },
    { id = 2; name = "Salad"; description = "Healthy"; price = 600; categoryId = 1; available = true },

    // Mains
    { id = 3; name = "Chicken"; description = "Grilled"; price = 1300; categoryId = 2; available = true },
    { id = 4; name = "Fish"; description = "Pan-seared"; price = 1400; categoryId = 2; available = true },

    // Desserts
    { id = 5; name = "Ice Cream"; description = "Chocolate & Vanilla"; price = 600; categoryId = 3; available = true },
    { id = 6; name = "Fruit Tart"; description = "Berries"; price = 700; categoryId = 3; available = true }
  ];

  public shared ({ caller }) func seed() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed data");
    };

    for (category in seedCategories.values()) {
      categories.add(category.id, category);
    };

    for (menuItem in seedMenuItems.values()) {
      menuItems.add(menuItem.id, menuItem);
    };
  };

  // Helper Functions for Tests
  public query ({ caller }) func getMenuItem(id : MenuItemId) : async MenuItem {
    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Menu item does not exist") };
      case (?menuItem) { menuItem };
    };
  };

  public query ({ caller }) func getCategory(id : CategoryId) : async Category {
    switch (categories.get(id)) {
      case (null) { Runtime.trap("Category does not exist") };
      case (?category) { category };
    };
  };

  public query ({ caller }) func getOrder(orderId : OrderId) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        // Only the order owner or admin can view the order
        if (caller != order.caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public query func testPing() : async Text {
    "pong";
  };
};
