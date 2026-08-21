const form = document.querySelector("#add-form") || document.querySelector("form");
const titleInput = form.querySelector("#title");
const priceInput = form.querySelector("#price");
const discountInput = form.querySelector("#discount");
const categoryInput = form.querySelector("#category");
const imageInput = form.querySelector("#image");
const productsListContainer = document.querySelector(".products-list");


function createProductCardHTML(product) {
	const discount = product.discountPercentage || 0;
	const originalPrice = Number(product.price).toFixed(2);
	const discountedPrice = discount > 0 
		? (originalPrice - (originalPrice * discount / 100)).toFixed(2) 
		: originalPrice;

	return `
		<li id="product-${product.id}" class="product-card">
			<div class="product-img">
				<img src="${product.thumbnail || product.image}" alt="${product.title}" />
			</div>
			<div class="product-info">
				<h3>${product.title}</h3>
				<span class="category-badge">${product.category}</span>
				<div class="price-container">
					<span class="current-price">$${discountedPrice}</span>
					${discount > 0 ? `<span class="old-price">$${originalPrice}</span>` : ""}
				</div>
			</div>
			<div class="product-actions">
				<button class="btn edit-btn" data-product-id="${product.id}">edit</button>
				<button class="btn delete-btn" data-product-id="${product.id}">delete</button>
			</div>
		</li>
	`;
}


function renderProductsTable(products) {
	const listHTML = products.map((product) => createProductCardHTML(product)).join("");
	productsListContainer.innerHTML = listHTML;
	productActions();
}

function productActions() {
	productsListContainer.onclick = async (e) => {
		const target = e.target;
		const id = target.dataset.productId;

		if (!id) return;

		if (target.classList.contains("delete-btn")) {
			await deleteProduct(id);
		} else if (target.classList.contains("edit-btn")) {
			const product = await getSingleProduct(id);
			if (product) {
				fillEditForm(product);
			}
		}
	};
}

async function getAllProducts() {
	fetch("https://dummyjson.com/products?limit=5")
		.then((response) => {
			if (!response.ok) {
				throw new Error("HTTP error " + response.status);
			}
			return response.json();
		})
		.then((data) => {
			renderProductsTable(data.products);
		})
		.catch((error) => {
			console.log(error);
		});
}

async function getSingleProduct(id) {
	try {
		const response = await fetch(`https://dummyjson.com/products/${id}`);
		return await response.json();
	} catch (e) {
		console.log("Error - ", e);
	}
}

async function addNewProductAsync(productData) {
	try {
		const response = await fetch("https://dummyjson.com/products/add", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(productData),
		});

		if (!response.ok) throw new Error("პროდუქტის დამატება ვერ მოხდა");

		const data = await response.json();
		productsListContainer.insertAdjacentHTML("beforeend", createProductCardHTML(data));
		form.reset();
	} catch (error) {
		console.log(error);
	}
}

async function deleteProduct(id) {
	try {
		const response = await fetch(`https://dummyjson.com/products/${id}`, {
			method: "DELETE",
		});

		if (!response.ok) throw new Error("წაშლა ვერ მოხერხდა");

		const productElement = document.getElementById(`product-${id}`);
		if (productElement) {
			productElement.remove();
		}
	} catch (error) {
		console.log("Error deleting product:", error);
	}
}


function fillEditForm(product) {
	titleInput.value = product.title || "";
	priceInput.value = product.price || "";
	discountInput.value = product.discountPercentage || "";
	categoryInput.value = product.category || "";
	imageInput.value = product.thumbnail || product.image || "";

	form.dataset.editId = product.id;
}

async function updateProduct(id, updatedData) {
	try {
		const response = await fetch(`https://dummyjson.com/products/${id}`, {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(updatedData),
		});

		if (!response.ok) throw new Error("განახლება ვერ მოხერხდა");

		const data = await response.json();
		const productElement = document.getElementById(`product-${id}`);
		if (productElement) {
			productElement.outerHTML = createProductCardHTML({ ...data, id });
		}

		delete form.dataset.editId;
		form.reset();
	} catch (error) {
		console.log("Error updating product:", error);
	}
}

getAllProducts();

form.addEventListener("submit", (e) => {
	e.preventDefault();

	const newProduct = {
		title: titleInput.value,
		price: Number(priceInput.value),
		discountPercentage: Number(discountInput.value),
		category: categoryInput.value,
		thumbnail: imageInput.value,
		rating: 5,
		stock: 10,
	};

	const currentEditId = form.dataset.editId;

	if (currentEditId) {
		updateProduct(currentEditId, newProduct);
	} else {
		addNewProductAsync(newProduct);
	}
});