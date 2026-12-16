sap.ui.define([
    "project1/controller/App.controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (AppController, JSONModel, Filter, FilterOperator) => {
    "use strict";

    return AppController.extend("project1.controller.Main", {
        onInit() {
            const oBooksModel = this.getTheModel("books");
            this.getView().setModel(oBooksModel, "books");

            oBooksModel.dataLoaded().then(() => {
                this.getOwnerComponent().setModel(this._createGenreModel(oBooksModel), "genres");
            });
        },
        _createGenreModel(oBooksModel) {
            const aBooks = oBooksModel.getProperty("/books") || [];
            const aGenres = ["All", ...new Set(aBooks.map((oBook) => oBook.Genre).filter(Boolean))];

            return new JSONModel({
                genres: aGenres.map((sGenre) => ({
                    key: sGenre,
                    text: sGenre
                }))
            });
        },
        async onAddBook() {

            this._pAddDialog ??= await this.loadFragment({ "name": "project1.view.AddRecordDialog" });
//Clear the fields before a new record is added
            this._pAddDialog.findAggregatedObjects(true,
                (oControl) => oControl.isA("sap.m.InputBase")).forEach((oField) => {
                    oField.setValue("");
                    oField.setValueState("None");
                });

            this._pAddDialog.open();
        },
        async onDeleteBook() {
            this._pDeleteDialog ??= await this.loadFragment({ "name": "project1.view.DeleteDialog" });
            this._pDeleteDialog.open();
        },

        onDeleteDialogConfirm() {
            const oTable = this.getView().byId("_IDGenTable1");
            const aSelectedItems = oTable.getSelectedItems();
            const aBooks = this.getTheModel("books").getProperty("/books");

            const aIndexes = aSelectedItems
                .map((oItem) => {
                    const sPath = oItem.getBindingContext("books").getPath();
                    return Number(sPath.substring(sPath.lastIndexOf("/") + 1));
                })
                .sort((a, b) => b - a);

            aIndexes.forEach((iIndex) => aBooks.splice(iIndex, 1));
            this.getTheModel("books").setProperty("/books", aBooks);

            oTable.removeSelections();
            this.byId("deleteDialog").close();
            this.getTheModel("books").setProperty("/isDeleteEnabled", false); //Button stayed enabled after delete, without selected items
        },
        onDeleteDialogCancel() {
            this.byId("deleteDialog").close();
            this.getView().byId("_IDGenTable1").removeSelections();
            this.getTheModel("books").setProperty("/isDeleteEnabled", false);//Button stayed enabled after delete, without selected items
        },

        onFiltering() {
            const { searchValue, selectedKey } = this.getTheModel('books').getData();
            const aFilters = [];

            if (selectedKey && selectedKey !== "All") {
                aFilters.push(new Filter("Genre", FilterOperator.EQ, selectedKey));
            }
            if (searchValue) {
                aFilters.push(new Filter("Name", FilterOperator.Contains, searchValue));
            }

            this.getView().byId("_IDGenTable1").getBinding("items").filter(aFilters);
        },
        onTitleChange(oEvent, bIsEditable) {
            const oContext = oEvent.getSource().getBindingContext("books");
            const oModel = oContext.getModel();

            oModel.setProperty("isEditable", bIsEditable, oContext);
        },
        onSelectionChange(oEvent) {
            const oTable = oEvent.getSource();
            const aSelectedItems = oTable.getSelectedItems();
            const bIsDeleteEnabled = aSelectedItems.length > 0;

            this.getTheModel("books").setProperty("/isDeleteEnabled", bIsDeleteEnabled);
        },
        onAddDialogConfirm() {
            const requiredFields = [["newBookId", "bookIdInputField"],
            ["newBookName", "bookNameInputField"],
            ["newBookAuthor", "bookAuthorInputField"],
            ["newBookGenre", "bookGenreInputField"],
            ["bookReleaseDatePicker", "bookReleaseDateInputField"],
            ["newBookQuantity", "bookQuantityInputField"]];

            let bFailed = false;
        //Validation
            for (const [id, labelId] of requiredFields) {
                const inputField = this.byId(id);
                const value = inputField.getValue().trim();
                const label = this.byId(labelId).getText();

                inputField.setValue(value);

                if (!value) {
                    bFailed = true;
                    inputField.setValueState("Error");
                    inputField.setValueStateText(`${label} is required`);
                }
                if(id === "newBookQuantity" && !/^\d+$/.test(value.trim())) {
                    bFailed = true;
                    inputField.setValueState("Error");
                    inputField.setValueStateText("Not a Valid Number!");
                }
            }
            if (bFailed) { //Show every error at once
                return;
            }
            
            const oNewBook = {
                ID: this.byId("newBookId").getValue().trim(),
                Name: this.byId("newBookName").getValue().trim(),
                Author: this.byId("newBookAuthor").getValue().trim(),
                Genre: this.byId("newBookGenre").getValue().trim(),
                ReleaseDate: this.byId("bookReleaseDatePicker").getValue(),
                AvailableQuantity: Number(this.byId("newBookQuantity").getValue()),
                isEditable: false
            }

            const oModel = this.getTheModel("books");
            const aBooks = oModel.getProperty("/books") || [];
            oModel.setProperty("/books", [...aBooks, oNewBook]);

            this.byId("addDialog").close();
        },
        onAddDialogCancel() {
            this.byId("addDialog").close();
        }
    });
});