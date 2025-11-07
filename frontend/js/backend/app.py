from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

app = Flask(__name__)
CORS(app)

# MongoDB connection
client = MongoClient("mongodb://127.0.0.1:27017/")
db = client["give_and_gain"]
users_collection = db["users"]
products_collection = db["products"]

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
# Dashboard Route
# -------------------------------

@app.route("/dashboard", methods=["GET"])
def dashboard():
    email = request.args.get("email")
    user_products = list(products_collection.find({"owner_email": email}, {"_id": 0}))
    total_credit = sum(p.get("credit_score", 0) for p in user_products)

    # Build proper dashboard JSON
    return jsonify({
        "total_credit": total_credit,
        "total_products": len(user_products),
        "exchanges": 0,
        "products": user_products  # send full products for activity list
    })

if __name__ == "__main__":
    app.run(debug=True)

@app.route("/dashboard", methods=["GET"])
def dashboard():
    email = request.args.get("email")
    if not email:
        return jsonify({"error": "Email not provided"}), 400

    user_products = list(products_collection.find({"owner_email": email}, {"_id": 0}))
    total_credit = sum(p.get("credit_score", 0) for p in user_products)

    activities = [{"title": f"Added product: {p['name']}", "time": "Just now"} for p in user_products]

    return jsonify({
        "creditScore": total_credit,
        "productsListed": len(user_products),
        "exchangesMade": 0,  # placeholder
        "activities": activities
    })

