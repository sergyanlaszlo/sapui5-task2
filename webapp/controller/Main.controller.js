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
        onAddBook() {
            const oModel = this.getTheModel("books");
            const aBooks = oModel.getProperty("/books");

            const oNewBook = {
                title: "",
                author: "",
                genre: "",
                releaseDate: "",
                availableQuantity: 0,
                isEditable: false
            };

            aBooks.push(oNewBook);
            oModel.setProperty("/books", aBooks);
        },
        onDeleteBook() {
            if (!this._pDeleteDialog) {
                this._pDeleteDialog = this.loadFragment({ "name": "project1.view.DeleteDialog" })
            };

            this._pDeleteDialog.then((oDialog) => oDialog.open());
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
        },
        onDeleteDialogCancel() {
            this.byId("deleteDialog").close();
            this.getView().byId("_IDGenTable1").removeSelections();
        },

        onFiltering() {
            const { searchValue, selectedKey } = this.getTheModel('books').getData();
            const aFilters = [];

            if (selectedKey && selectedKey !== "All"){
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
        }
    });
});