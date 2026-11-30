import { useEffect, useState } from "react";

const API_BASE = "http://localhost:5005/api";

const AllItemsPage = () => {

    const [items, setItems] = useState([]);



    // GET ALL ITEMS FUNCTION
    const getAllItems = async () => {

        try {
            const response = await fetch(`${API_BASE}/items`);
            const jsonData = await response.json();

            setItems(jsonData);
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
        getAllItems();
    }, []);

    return <>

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

                {items.map(item => (
                    <tr key={item.item_id}>
                        <td>{item.item_id}</td>
                        <td>{item.item_name}</td>
                        <td>{item.item_quantity}</td>
                        <td>{truncDesc(item.item_description)}</td>
                        <td>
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
                        </td>
                    </tr>
                ))};

            </tbody>
        </table>

    </>
};

export default AllItemsPage;