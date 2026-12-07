sap.ui.define([
    "project1/controller/App.controller",
    "sap/ui/core/Item"
], (AppController, Item) => {
    "use strict";

    return AppController.extend("project1.controller.Main", {
        onInit() {
            const oBooksModel = this.getOwnerComponent().getModel("books");
            this.getView().setModel(oBooksModel, "books");

            oBooksModel.dataLoaded().then(() => {
                const aBooks = oBooksModel.getProperty("/books") || [];
                const aGenres = [...new Set(aBooks.map((oBook) => oBook.Genre).filter(Boolean))];
                const oGenreSelect = this.getView().byId("genreSelect");

                aGenres.forEach((sGenre) => {
                    oGenreSelect.addItem(new Item({ key: sGenre, text: sGenre }));
                });
            });
        },
        onAddBook() {
//            const oTable = this.getView().getModel("books");
            const oTable = this.getTheModel("books");
            const aBooks = oTable.getProperty("/books");

            const oNewBook = {
                title: "",
                author: "",
                genre: "",
                releaseDate: "",
                availableQuantity: 0
            };

            aBooks.push(oNewBook);
            oTable.setProperty("/books", aBooks)
        },
        onDeleteBook() {
            const aSelectedItems = this.getView().byId("_IDGenTable1").getSelectedItems();
            const aBooks = this.getTheModel("books").getProperty("/books");

    const aIndexes = aSelectedItems
        .map((oItem) => {
            const sPath = oItem.getBindingContext("books").getPath();
            return Number(sPath.substring(sPath.lastIndexOf("/") + 1));
        })
        .sort((a, b) => b - a);

    aIndexes.forEach((iIndex) => aBooks.splice(iIndex, 1));
    this.getTheModel("books").setProperty("/books", aBooks);
        },

        onSearch(oEvent) {
            const sQuery = oEvent.getParameter("query");
            const aBooks = this.getTheModel("books").getProperty("/books");

            const aBooksFiltered = aBooks.filter(book =>
                 book.Name.toLowerCase().includes(sQuery.toLowerCase()));

            this.getTheModel("books").setProperty("/books", aBooksFiltered);
        },

        onGenreChange(oEvent) {
            const sSelectedGenre = this.byId("genreSelect").getSelectedKey();
            const aBooks = this.getTheModel("books").getProperty("/books");

            const aBooksFiltered = aBooks.filter(book => book.Genre === sSelectedGenre);
            this.getTheModel("books").setProperty("/books", aBooksFiltered);
        }
        
    });
});