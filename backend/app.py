import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from dotenv import load_dotenv
load_dotenv()
print("MONGO_URI:", os.environ.get("MONGO_URI"))
import certifi

client = MongoClient(
    os.environ.get("MONGO_URI"),
    tls=True,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=30000
)
app = Flask(__name__)
CORS(app)

# -------------------------------
# MongoDB connection
# -------------------------------

db = client["give_and_gain"]
users_collection = db["users"]
products_collection = db["products"]
default_products_collection = db["default_products"]  # Default exchange products
exchanges_collection = db["exchanges"]  # Store confirmed exchanges

# -------------------------------
# Auth Routes
# -------------------------------
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if users_collection.find_one({"email": email}):
        return jsonify({"success": False, "message": "Email already exists."})

    hashed_password = generate_password_hash(password)
    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "location": "",
        "reputation": 0,
        "created_at": datetime.utcnow()
    })
    return jsonify({"success": True, "message": "Account created successfully!"})

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    user = users_collection.find_one({"email": email})
    if not user or not check_password_hash(user["password"], password):
        return jsonify({"success": False, "message": "Invalid email or password."})

    return jsonify({"success": True, "message": "Login successful!"})

# -------------------------------
# Profile Routes
# -------------------------------
@app.route("/profile", methods=["GET", "PUT"])
def profile():
    email = request.args.get("email") if request.method == "GET" else request.json.get("email")
    user = users_collection.find_one({"email": email})
    if not user:
        return jsonify({"success": False, "message": "User not found."})

    if request.method == "GET":
        user_products = list(products_collection.find({"owner_email": email}, {"_id": 0}))
        return jsonify({
            "name": user["name"],
            "email": user["email"],
            "location": user.get("location", ""),
            "reputation": user.get("reputation", 0),
            "products": user_products
        })

    if request.method == "PUT":
        data = request.json
        users_collection.update_one(
            {"email": email},
            {"$set": {
                "name": data.get("name", user["name"]),
                "location": data.get("location", user.get("location", ""))
            }}
        )
        return jsonify({"success": True, "message": "Profile updated successfully!"})

# -------------------------------
# Product Routes
# -------------------------------
@app.route("/add_product", methods=["POST"])
def add_product():
    data = request.json
    name = data.get("name")
    desc = data.get("desc")
    category = data.get("category")
    credit = data.get("credit")
    owner_email = data.get("owner_email")

    product = {
        "name": name,
        "description": desc,
        "category": category,
        "credit_score": credit,
        "owner_email": owner_email,
        "created_at": datetime.utcnow()
    }

    products_collection.insert_one(product)
    return jsonify({"success": True, "message": f"Product '{name}' added successfully!"})

@app.route("/products", methods=["GET"])
def get_products():
    all_products = list(products_collection.find({}, {"_id": 0}))
    return jsonify(all_products)

# -------------------------------
# Exchange Routes
# -------------------------------
@app.route("/exchange_options", methods=["GET"])
def exchange_options():
    product_credit = int(request.args.get("credit"))
    options = list(default_products_collection.find(
        {"credit_score_min": {"$lte": product_credit}, "credit_score_max": {"$gte": product_credit}},
        {"_id": 0}
    ))
    return jsonify(options)

@app.route("/confirm_exchange", methods=["POST"])
def confirm_exchange():
    data = request.json
    user_product_name = data.get("user_product_name")
    selected_product_name = data.get("selected_product_name")
    user_email = data.get("user_email")

    exchanges_collection.insert_one({
        "user_email": user_email,
        "user_product_name": user_product_name,
        "exchanged_with": selected_product_name,
        "timestamp": datetime.utcnow()
    })

    return jsonify({"success": True, "message": f"Exchange confirmed: {user_product_name} ↔ {selected_product_name}"})

# -------------------------------
# Dashboard Route
# -------------------------------
@app.route("/dashboard", methods=["GET"])
def dashboard():
    email = request.args.get("email")
    user_products = list(products_collection.find({"owner_email": email}, {"_id": 0}))
    total_credit = sum(p.get("credit_score", 0) for p in user_products)
    user_exchanges = list(exchanges_collection.find({"user_email": email}, {"_id": 0}))
    activities = [{"title": f"Added product: {p['name']}", "time": "Just now"} for p in user_products]
    activities += [{"title": f"Exchanged: {ex['user_product_name']} ↔ {ex['exchanged_with']}", "time": "Just now"} for ex in user_exchanges]

    return jsonify({
        "creditScore": total_credit,
        "productsListed": len(user_products),
        "exchangesMade": len(user_exchanges),
        "activities": activities
    })

# -------------------------------
# Run the App
# -------------------------------
if __name__ == "__main__":
    app.run(debug=True)
