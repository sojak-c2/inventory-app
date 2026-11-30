import { useEffect, useState } from "react";

const API_BASE = "http://localhost:5005/api";

const MyItemsPage = ({ currentUserId, authChecked }) => {

    const [items, setItems] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState({
        item_name: "",
        item_quantity: 0,
        item_description: "",
    });


    // GET CURRENT USER'S ITEMS FUNCTION
    const getMyItems = async () => {

        try {
            const response = await fetch(`${API_BASE}/my-items`, {
                credentials: "include",
            });
            const jsonData = await response.json();

            setItems(jsonData);
        } catch (err) {
            console.error(err.message);
        }

    };


    // SAVE A NEW ITEM
    const saveNewItem = async () => {
        try {
            const response = await fetch(`${API_BASE}/items`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    owner_id: currentUserId,
                    item_name: draft.item_name.trim(),
                    quantity: Number.isNaN(draft.item_quantity) ? 0 : draft.item_quantity,
                    description: draft.item_description.trim(),
                }),
            });

            // const updatedItem = await response.json();

            // setItems((prev) => prev.map((item) => (item.item_id === item_id ? updatedItem : item)));

            window.location = `/my-items`;

        } catch (err) {
            console.error(err.message);
        }
    };

    // START EDITING MODE ON AN ITEM ROW
    const startEditing = (item) => {
        setEditingId(item.item_id);
        setDraft({
            item_name: item.item_name ?? "",
            item_quantity: item.item_quantity ?? "0",
            item_description: item.item_description ?? "",
        });
    };

    // CANCEL EDITING MODE
    const cancelEditing = () => {
        setEditingId(null);
    };

    // UPDATE DRAFT INPOUT VALUES
    const handleDraftChange = (e) => {
        const { name: name, value } = e.target;
        setDraft((prev) => ({
            ...prev,
            [name]: name === "item_quantity" ? Number(value) : value,
        }));

    };


    // SAVE EDITED ITEM
    const saveItemEdit = async (item_id) => {
        try {
            const response = await fetch(`${API_BASE}/my-items/${item_id}`, {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    item_name: draft.item_name.trim(),
                    quantity: Number.isNaN(draft.item_quantity) ? 0 : draft.item_quantity,
                    description: draft.item_description.trim(),
                }),
            });

            const updatedItem = await response.json();

            setItems((prev) => prev.map((item) => (item.item_id === item_id ? updatedItem : item)));

            setEditingId(null);
        } catch (err) {
            console.error(err.message);
        }
    };


    // DELETE AN ITEM FUNCTION
    const delItem = async (target_item_id) => {
        try {
            const delItem = await fetch(`${API_BASE}/my-items/${target_item_id}`, {
                method: "DELETE",
                credentials: "include"
            });

            setItems((prev) =>
                prev.filter((row) => row.item_id !== target_item_id)
            );


        } catch (err) {
            console.error(err.message);
        }

    };

    // TRUNCATE DESCRIPTION FUNCTION
    const truncDesc = (long_description) => {
        let short_description = ""

        if (typeof long_description !== "string") {
            return "";
        } else if (long_description.length > 100) {
            short_description = long_description.slice(0, 100) + "...";
        } else {
            short_description = long_description;
        }

        return short_description;
    };

    useEffect(() => {
        if (!authChecked || !currentUserId) return;

        const loadItems = async () => {
            const response = await fetch(
                `${API_BASE}/my-items`,
                { credentials: "include" }
            );

            if (!response.ok) {
                throw new Error(`Could not load items (${response.status})`);
            }

            setItems(await response.json());
        };

        loadItems().catch((err) => console.error(err.message));
    }, [authChecked, currentUserId]);

    if (!authChecked) return <p>Checking login...</p>;
    if (!currentUserId) return <p>Please log in to view your items.</p>;

    return (

        <>

            {/* ADD NEW ITEMS MODAL */}
            {/* <!-- Button trigger modal --> */}
            <button
                type="button"
                className="btn btn-success"
                data-bs-toggle="modal"
                data-bs-target="#new-item-modal"
                onClick={() =>
                    setDraft({
                        item_name: "",
                        item_quantity: 0,
                        item_description: "",
                    })
                }
            >
                ADD NEW ITEM
            </button>

            {/* <!-- Modal --> */}
            <div className="modal fade" id="new-item-modal" tabIndex={-1} aria-labelledby="new-item-modal-title" aria-hidden="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h1 className="modal-title fs-5" id="new-item-modal-header">Create A New Item</h1>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <form>
                                <div className="mb-3">
                                    <label for="item-name" className="col-form-label">Item Name:</label>
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="item_name"
                                        value={draft.item_name}
                                        onChange={handleDraftChange}

                                    />
                                </div>
                                <div className="mb-3">
                                    <label for="item-quantity" className="col-form-label">Quantity:</label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        name="item_quantity"
                                        min="0"
                                        value={draft.item_quantity}
                                        onChange={handleDraftChange}
                                    />

                                    <div className="mb-3">
                                        <label for="item-description" className="col-form-label">Description:</label>
                                        <textarea
                                            type="text"
                                            className="form-control form-control-sm"
                                            name="item_description"
                                            value={draft.item_description}
                                            onChange={handleDraftChange}
                                        ></textarea>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                            <button type="button" className="btn btn-success" onClick={() => saveNewItem()}>Save Item</button>
                        </div>
                    </div>
                </div>
            </div>


            {/* ITEMS TABLE */}
            <table className="table table-striped table-dark">
                <thead>
                    <tr>
                        <th scope="col">Item ID</th>
                        <th scope="col">Item Name</th>
                        <th scope="col">Quantity</th>
                        <th scope="col">Description</th>
                        <th scope="col">Actions</th>


                    </tr>
                </thead>
                <tbody>

                    {items.map(item => {
                        const isEditing = editingId === item.item_id;

                        return (
                            <tr key={items.item_id}>
                                <td>{item.item_id}</td>

                                <td>
                                    {/* ITEM NAME COLUMN */}
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            name="item_name"
                                            value={draft.item_name}
                                            onChange={handleDraftChange}
                                        />
                                    ) : (
                                        item.item_name
                                    )}
                                </td>

                                <td>
                                    {/* ITEM QUANTITY COLUMN*/}
                                    {isEditing ? (
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            name="item_quantity"
                                            min="0"
                                            value={draft.item_quantity}
                                            onChange={handleDraftChange}
                                        />
                                    ) : (
                                        item.item_quantity
                                    )}

                                </td>

                                <td>
                                    {/* ITEM DESCRIPTION COLUMN */}
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            name="item_description"
                                            value={draft.item_description}
                                            onChange={handleDraftChange}
                                        />
                                    ) : (
                                        truncDesc(item.item_description)
                                    )}



                                </td>

                                <td>
                                    {/* ACTIONS COLUMN */}
                                    {isEditing ? (
                                        <>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-success me-2"
                                                onClick={() => saveItemEdit(item.item_id)}>Save</button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-secondary"
                                                onClick={cancelEditing}
                                            >Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-warning me-2"
                                                disabled={editingId !== null}
                                                onClick={() => startEditing(item)}
                                            >Edit</button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-danger"
                                                disabled={editingId !== null}
                                                onClick={() => delItem(item.item_id)}
                                            >Delete</button>


                                            {/* ITEM DETAIL MODAL */}
                                            {/* <!-- Button trigger modal --> */}
                                            <button type="button" className="btn btn-primary" data-bs-toggle="modal" data-bs-target={`#item-detail-modal-${item.item_id}`}>
                                                Details
                                            </button>

                                            {/* <!-- Modal --> */}
                                            <div className="modal fade" id={`item-detail-modal-${item.item_id}`} tabindex={-1} aria-labelledby="item-detail-modal-title" aria-hidden="true">
                                                <div className="modal-dialog">
                                                    <div className="modal-content bg-dark text-light">
                                                        <div className="modal-header">
                                                            <h1 className="modal-title fs-5" id="exampleModalLabel">Selected Item Details</h1>
                                                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                                                        </div>
                                                        <div className="modal-body">
                                                            <table className="table table-dark table-striped">
                                                                <thead>
                                                                    <tr>
                                                                        <th scope="col">Attribute</th>
                                                                        <th scope="col">Values</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    <tr>
                                                                        <th scope="row">Item ID</th>
                                                                        <td>{item.item_id}</td>
                                                                    </tr>
                                                                    <tr>
                                                                        <th scope="row">Item Name</th>
                                                                        <td>{item.item_name}</td>
                                                                    </tr>
                                                                    <tr>
                                                                        <th scope="row">Item Quantity</th>
                                                                        <td>{item.item_quantity}</td>
                                                                    </tr>
                                                                    <tr>
                                                                        <th scope="row">Item Description</th>
                                                                        <td>{item.item_description}</td>
                                                                    </tr>
                                                                    <tr>
                                                                        <th scope="row">Creator's User ID</th>
                                                                        <td>{item.assoc_user_id}</td>
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                        <div className="modal-footer">
                                                            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )
                                    }
                                </td>
                            </tr>

                        )
                    })}
                </tbody>
            </table>
        </>
    );
};

export default MyItemsPage;