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
        formatReleaseYear(sReleaseDate){
            const oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            return  oBundle.getText("published", [sReleaseDate.slice(0,4)]);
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
            this._pAddDialog.setModel(this._createNewBookModel(), "newBook");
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

        _createNewBookModel() {
            return new JSONModel({
                ID: {
                    value: "",
                    valueState:"None",
                    valueStateText:""
                },
                BookName:{
                    value: "",
                    valueState:"None",
                    valueStateText:""
                },
                BookAuthor:{
                    value: "",
                    valueState:"None",
                    valueStateText:""
                },
                BookGenre:{
                    value: "",
                    valueState:"None",
                    valueStateText:""
                },
                BookReleaseDate:{
                    value: "",
                    valueState:"None",
                    valueStateText:""
                },
                BookQuantity:{
                    value: "",
                    valueState:"None",
                    valueStateText:""
                }
            })
        },
        onAddDialogConfirm() {
            if (this._validateInput() === false) { return; }
            const oBooks = this.getTheModel("books");
            const aBooks = oBooks.getProperty("/books");
            const oNewBookModel = this.byId("addDialog").getModel("newBook");

            const oNewBook = {
                ID: oNewBookModel.getProperty("/ID/value"),
                Name: oNewBookModel.getProperty("/BookName/value"),
                Author: oNewBookModel.getProperty("/BookAuthor/value"),
                Genre: oNewBookModel.getProperty("/BookGenre/value"),
                ReleaseDate: oNewBookModel.getProperty("/BookReleaseDate/value"),
                AvailableQuantity: oNewBookModel.getProperty("/BookQuantity/value"),
                isEditable: false
            };

            oBooks.setProperty("/books", [...aBooks, oNewBook]);
            this.byId("addDialog").close();
        },
        _validateInput() {
            const oModel = this.byId("addDialog").getModel("newBook");
            const oFields = oModel.getData();
            let bIsValid = true;

            for (const [sField, oField] of Object.entries(oFields)) {
                const sValue = String(oField.value).trim();
                const bIsEmpty = sValue === "";
                const oTextBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();

                oModel.setProperty(`/${sField}/value`, sValue);
                oModel.setProperty(`/${sField}/valueState`, bIsEmpty ? "Error" : "None");
                oModel.setProperty(`/${sField}/valueStateText`, "");

                if (bIsEmpty) {
                    bIsValid = false;
                    oModel.setProperty(`/${sField}/valueStateText`, oTextBundle.getText("emptyField"));
                }
                if (sField === "BookReleaseDate") {
                    if (!this.byId("bookReleaseDatePicker").isValidValue()) {
                        oModel.setProperty(`/${sField}/valueState`, "Error");
                        oModel.setProperty(`/${sField}/valueStateText`, oTextBundle.getText("invalidDate"));
                        bIsValid = false;
                    }
                }
                if (sField === "BookQuantity") {
                    if (!/^\d+$/.test(sValue)) {
                        oModel.setProperty(`/${sField}/valueState`, "Error");
                        oModel.setProperty(`/${sField}/valueStateText`, oTextBundle.getText("invalidQuantity"));
                        bIsValid = false;
                    }
                }
            }
            return bIsValid;
        },
        onAddDialogCancel() {
            this.byId("addDialog").close();
        }
    });
});