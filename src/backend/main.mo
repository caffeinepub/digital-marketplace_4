import Array "mo:core/Array";
import Order "mo:core/Order";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  module SellerProfile {
    public func compareByTotalEarned(profile1 : SellerProfile, profile2 : SellerProfile) : Order.Order {
      Nat.compare(profile1.totalEarned, profile2.totalEarned);
    };
  };

  type SellerProfile = {
    id : Principal;
    name : Text;
    description : Text;
    totalEarned : Nat;
    totalOwedCommission : Nat;
    registeredAt : Int;
  };

  module Product {
    public func compareByPrice(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.price, product2.price);
    };
  };

  type Product = {
    id : Text;
    sellerId : Principal;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    fileKey : Text;
    status : {
      #pending;
      #approved;
      #rejected;
    };
    createdAt : Int;
  };

  module Sale {
    public func compareBySalePrice(sale1 : Sale, sale2 : Sale) : Order.Order {
      Nat.compare(sale1.salePrice, sale2.salePrice);
    };
  };

  type Sale = {
    id : Text;
    productId : Text;
    buyerId : Principal;
    sellerId : Principal;
    salePrice : Nat;
    commission : Nat;
    sellerPayout : Nat;
    timestamp : Int;
  };

  module PayoutRecord {
    public func compareByAmount(record1 : PayoutRecord, record2 : PayoutRecord) : Order.Order {
      Nat.compare(record1.amount, record2.amount);
    };
  };

  type PayoutRecord = {
    id : Text;
    sellerId : Principal;
    amount : Nat;
    status : {
      #pending;
      #settled;
    };
    createdAt : Int;
  };

  module ProductStatus {
    public func fromText(status : Text) : ?{ #pending; #approved; #rejected } {
      if (status == "pending") { return ?#pending };
      if (status == "approved") { return ?#approved };
      if (status == "rejected") { return ?#rejected };
      null;
    };
  };

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  // Access Control System
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Product Storage System
  include MixinStorage();

  // Persistent Data Structures
  // Sellers
  let sellers = Map.empty<Principal, SellerProfile>();

  // Products
  let products = Map.empty<Text, Product>();

  // Sales
  let sales = Map.empty<Text, Sale>();

  // Payouts
  let payouts = Map.empty<Text, PayoutRecord>();

  // User Profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions (Required by Frontend)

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

  // Admin Functions

  public shared ({ caller }) func registerAdmin() : async () {
    switch (AccessControl.getUserRole(accessControlState, caller)) {
      case (#admin) { Runtime.trap("Caller is already admin! Only the first caller can become admin."); };
      case (_) {};
    };
    let adminProfile : SellerProfile = {
      id = caller;
      name = "IC Digital Marketplace Admin";
      description = "";
      totalEarned = 0;
      totalOwedCommission = 0;
      registeredAt = Time.now();
    };
    sellers.add(caller, adminProfile);
    AccessControl.initialize(accessControlState, caller, "", "");
  };

  public shared ({ caller }) func approveProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can approve products");
    };
    let product = getProductInternal(productId);
    if (product.status != #pending) {
      Runtime.trap("This product is not pending approval. Please verify id and status.");
    };

    let updatedProduct : Product = {
      product with status = #approved;
    };
    products.add(productId, updatedProduct);
  };

  public shared ({ caller }) func rejectProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reject products");
    };
    let product = getProductInternal(productId);
    if (product.status != #pending) {
      Runtime.trap("This product is not pending approval. Please verify id and status.");
    };

    let updatedProduct : Product = {
      product with status = #rejected;
    };
    products.add(productId, updatedProduct);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all products");
    };
    products.values().toArray();
  };

  public query ({ caller }) func getAllSellers() : async [SellerProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all sellers");
    };
    sellers.values().toArray();
  };

  public query ({ caller }) func getAllSales() : async [Sale] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all sales");
    };
    sales.values().toArray();
  };

  public query ({ caller }) func getAllPayouts() : async [PayoutRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all payouts");
    };
    payouts.values().toArray();
  };

  public shared ({ caller }) func createPayoutRecord(sellerId : Principal, amount : Nat) : async PayoutRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create payout records");
    };
    let payoutRecord : PayoutRecord = {
      id = (payouts.size() + 1).toText();
      sellerId;
      amount;
      status = #pending;
      createdAt = Time.now();
    };
    payouts.add(payoutRecord.id, payoutRecord);
    payoutRecord;
  };

  public shared ({ caller }) func markPayoutSettled(payoutId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can mark payouts as settled");
    };
    let payout = getPayoutRecord(payoutId);
    let updatedPayout : PayoutRecord = {
      payout with status = #settled;
    };
    payouts.add(payoutId, updatedPayout);
  };

  // Seller Functions

  public shared ({ caller }) func registerAsSeller(name : Text, description : Text) : async SellerProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can register as sellers");
    };
    if (sellers.containsKey(caller)) {
      Runtime.trap("Seller with this principal already exists!");
    };
    let sellerProfile : SellerProfile = {
      id = caller;
      name;
      description;
      totalEarned = 0;
      totalOwedCommission = 0;
      registeredAt = Time.now();
    };
    sellers.add(caller, sellerProfile);
    sellerProfile;
  };

  type UploadProductInput = {
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    fileKey : Text;
  };

  public shared ({ caller }) func uploadProduct(input : UploadProductInput) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload products");
    };
    let product : Product = {
      id = (products.size() + 1).toText();
      sellerId = caller;
      name = input.name;
      description = input.description;
      price = input.price;
      category = input.category;
      fileKey = input.fileKey;
      status = #pending;
      createdAt = Time.now();
    };
    products.add(product.id, product);
    product;
  };

  public query ({ caller }) func getMyProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their products");
    };
    products.values().toArray().filter(
      func(p) { p.sellerId == caller }
    );
  };

  public query ({ caller }) func getMyEarnings() : async { totalEarned : Nat; totalOwedCommission : Nat; pendingPayouts : Nat } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their earnings");
    };
    let sellerProfile = getSellerProfileInternal(caller);
    let pendingPayouts = payouts.values().toArray().filter(
      func(p) { p.sellerId == caller and p.status == #pending }
    ).size();
    {
      totalEarned = sellerProfile.totalEarned;
      totalOwedCommission = sellerProfile.totalOwedCommission;
      pendingPayouts;
    };
  };

  public query ({ caller }) func getMyPayouts() : async [PayoutRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their payouts");
    };
    payouts.values().toArray().filter(
      func(p) { p.sellerId == caller }
    );
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete products");
    };
    let product = getProductInternal(productId);
    if (product.sellerId != caller) {
      Runtime.trap("Only the owner of this product can delete it.");
    };
    switch (product.status) {
      case (#approved) {
        Runtime.trap("Cannot delete an approved product");
      };
      case (_) {};
    };
    products.remove(productId);
  };

  // Buyer Functions

  public shared ({ caller }) func purchaseProduct(productId : Text) : async Sale {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can purchase products");
    };
    let product = getProductInternal(productId);
    if (product.status != #approved) {
      Runtime.trap("This product is not for sale at the moment. Please verify id and status.");
    };

    let commission = if (product.price < 5) { 0 } else {
      product.price / 5;
    };

    let sellerPayout = product.price - commission;

    let sale : Sale = {
      id = (sales.size() + 1).toText();
      productId;
      buyerId = caller;
      sellerId = product.sellerId;
      salePrice = product.price;
      commission;
      sellerPayout;
      timestamp = Time.now();
    };
    sales.add(sale.id, sale);

    let sellerProfile = getSellerProfileInternal(product.sellerId);
    let updatedSellerProfile : SellerProfile = {
      sellerProfile with
      totalEarned = sellerProfile.totalEarned + sellerPayout;
      totalOwedCommission = sellerProfile.totalOwedCommission + commission;
    };
    sellers.add(product.sellerId, updatedSellerProfile);
    sale;
  };

  public query ({ caller }) func getMyPurchases() : async [Sale] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their purchases");
    };
    sales.values().toArray().filter(
      func(s) { s.buyerId == caller }
    );
  };

  // Public Functions (accessible to everyone including guests)

  public query func listApprovedProducts() : async [Product] {
    products.values().toArray().filter(
      func(p) { switch (p.status) {
        case (#approved) { true };
        case (_) { false };
      } }
    );
  };

  public query func getProduct(productId : Text) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    switch (AccessControl.getUserRole(accessControlState, caller)) {
      case (#admin) { true };
      case (_) { false };
    };
  };

  public query ({ caller }) func isSeller() : async Bool {
    sellers.containsKey(caller);
  };

  public query ({ caller }) func getMySellerProfile() : async ?SellerProfile {
    sellers.get(caller);
  };

  // Helper Functions

  func getProductInternal(productId : Text) : Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product with id " # productId # " not found.") };
      case (?product) { product };
    };
  };

  func getSellerProfileInternal(caller : Principal) : SellerProfile {
    switch (sellers.get(caller)) {
      case (null) { Runtime.trap("Seller profile for actor " # caller.toText() # " not found.") };
      case (?profile) { profile };
    };
  };

  func getPayoutRecord(payoutId : Text) : PayoutRecord {
    switch (payouts.get(payoutId)) {
      case (null) { Runtime.trap("Payout with id " # payoutId # " not found.") };
      case (?payout) { payout };
    };
  };
};
