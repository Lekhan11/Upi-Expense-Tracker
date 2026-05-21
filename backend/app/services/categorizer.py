CATEGORY_RULES: dict[str, list[str]] = {
    "Food": [
        "swiggy", "zomato", "dominos", "pizza", "mcdonalds", "kfc",
        "uber eats", "food", "restaurant", "cafe", "starbucks", "chipotle",
        "subway", "burger", "biryani", "dosa",
    ],
    "Travel": [
        "uber", "ola", "rapido", "redbus", "makemytrip", "irctc",
        "cleartrip", "goibibo", "flight", "railway", "metro", "fuel",
        "petrol", "train", "bus", "cab",
    ],
    "Bills": [
        "electricity", "water", "gas", "wifi", "broadband", "jio",
        "airtel", "vodafone", "recharge", "bill", "postpaid", "prepaid",
        "dth", "bsnl", "tata power", "adani",
    ],
    "Shopping": [
        "amazon", "flipkart", "myntra", "ajio", "nykaa", "meesho",
        "snapdeal", "shopping", "bigbasket", "blinkit", "zepto",
        "instamart", "dmart", "reliance",
    ],
    "Entertainment": [
        "netflix", "hotstar", "spotify", "prime video", "bookmyshow",
        "pvr", "inox", "cinema", "youtube premium", "games", "xbox",
    ],
}


def categorize_transaction(text: str, receiver: str) -> str:
    combined = f"{text} {receiver}".lower()
    for category, keywords in CATEGORY_RULES.items():
        if any(kw in combined for kw in keywords):
            return category
    return "Others"