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
            const aGenres = [...new Set(aBooks.map((oBook) => oBook.Genre).filter(Boolean))];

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
                availableQuantity: 0
            };

            aBooks.push(oNewBook);
            oModel.setProperty("/books", aBooks);
        },
        onDeleteBook() {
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
        },

        onSearch(oEvent) {
            const sQuery = oEvent.getParameter("query");

            const oFilter = new Filter("Name", FilterOperator.Contains, sQuery);
            const oBinding = this.getView().byId("_IDGenTable1").getBinding("items");
            oBinding.filter(oFilter);
        },

        onGenreChange() {
            const sSelectedGenre = this.byId("genreSelect").getSelectedKey();

            const oFilter = new Filter("Genre", FilterOperator.EQ, sSelectedGenre);
            const oBinding = this.getView().byId("_IDGenTable1").getBinding("items");
            oBinding.filter(sSelectedGenre ? [oFilter] : []);
        }
    });
});