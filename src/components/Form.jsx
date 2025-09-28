import { useState } from "react";

function Form(props) {
    const [newName, setNewName] = useState("");

    function handleChange(e) {
        setNewName(e.target.value);
    }

    function handleSubmit(event) {
        event.preventDefault();
        props.addTask(newName);
        setNewName("");
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2 className="label-wrapper">
                <label htmlFor="new-todo-input" className="label__lg">
                    What needs to be done?
                </label>
            </h2>
            <input
                id="new-todo-input"
                className="input input__lg"
                type="text"
                value={newName}
                onChange={handleChange}
            />
            <button type="submit" className="btn btn__primary btn__lg">
                Add
            </button>
        </form>
    );
}

export default Form;
