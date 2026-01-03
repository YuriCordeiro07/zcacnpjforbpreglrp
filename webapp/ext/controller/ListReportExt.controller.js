sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator'
], function(Controller, MessageToast,Filter, FilterOperator) {
    'use strict';

    return Controller.extend("zcantu.zcacnpjforbpreglrp.ext.controller.ListReportExt"), {

        onModifyStatus: function(oEvent) {
            var oStatusDialog = {
                StatusNew: "",
                ModifyStatusFunction: this._ModifyStatus.bind(this)
            };
            this.getOwnerComponent().getModel("statusDialog").setData(oStatusDialog)

            this._openStatusDialog()
        },
        onConfirmModifyStatus: function (oEvent) {
            let oStatusDialog = this.getOwnerComponent().getModel("statusDialog").getData()
            this._getStatusDialog().setBusy(true)
            const oStatusNewControl = sap.ui.getCore().byId("StatusNew")
            if (!oStatusNewControl.getSelectedKey()) {
                oStatusNewControl.setValueState("Error");
                oStatusNewControl.setValueStateText(this._getResourceBundle().getText("invalidValue"));
                return
            } else {
                this._initFormControl()
            }
            oStatusDialog.ModifyStatusFunction()
        },

        onStatusSuggest: function (oEvent) {
            var sTerm = oEvent.getParameter("suggestValue");
            this._genericInputSuggest(oEvent.getSource(), "StatusReg", "StatusRegText", sTerm);
        },

        onCancelModStatusDialog: function (oEvent) {
            this._initFormControl()
            this._getStatusDialog().setBusy(false)
            this._getStatusDialog().close();
        },

        _ModifyStatus: function () {
            var that = this;

            this.getView().setBusy(true)

            var mParams = {};
            mParams.success = function (oData) {
                that.extensionAPI.refreshTable();
                that._ModStatusSuccessCallback(that._getResourceBundle().getText("StatusModifySucess"))
            };
            mParams.error = function (oError) {
                that._ModStatusErrorCallback(oError)
            };

            this.extensionAPI.getSelectedContexts().forEach(oContext => {
                let sUrlParam = this._getModifyStatusUrlParam(oContext)
                oContext.getModel().callFunction("/ModifyStatus", {
                    method: "POST",
                    urlParameters: sUrlParam,
                    success: mParams.success,
                    error: mParams.error
                });
            })
        },

        _getModifyStatusUrlParam: function (oContext){
            return {
                "CNPJBranch": oContext.getObject().CNPJBranch,
                "StatusNew": this.getOwnerComponent().getModel("statusDialog").getData().StatusNew
            }
        },

        _getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        _ModStatusErrorCallback: function (oError) {
            this._getStatusDialog().setBusy(false)
            this.getView().setBusy(false)
            this.onCancelModStatusDialog()
            MessageToast.show(JSON.parse(oError.responseText).error.message.value);
        },

        _ModStatusSuccessCallback: function (sMessage) {
            this._getStatusDialog().setBusy(false)
            this.getView().setBusy(false)
            this.onCancelModStatusDialog()
            MessageToast.show(sMessage);
        },

        _genericInputSuggest(oInput, sKey, sText, sTerm) {

            var aFilter = [];

            if (sText) {
                aFilter.push(new Filter({
                    filters: [
                        new Filter(sKey, FilterOperator.Contains, sTerm),
                        new Filter(sText, FilterOperator.Contains, sTerm),
                    ],
                    and: false
                }));
            } else {
                aFilter.push(new Filter({
                    filters: [
                        new Filter(sKey, FilterOperator.Contains, sTerm)
                    ]
                }));
            }

            oInput.setFilterFunction(function (sTerm, oItem) {
                // A case-insensitive "string contains" style filter
                // Check first by key and if it is not valid use text
                if (oItem.getKey().match(new RegExp(sTerm, "i"))) {
                    return oItem.getKey().match(new RegExp(sTerm, "i"));
                } else {
                    return oItem.getText().match(new RegExp(sTerm, "i"));
                }
            });

            oInput.getBinding("suggestionItems").filter(aFilter);

        },

        _openStatusDialog: function(){
            this._getStatusDialog().open();
        },

        _getStatusDialog: function () {
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment("zcantu.zcacnpjforbpreglrp.ext.fragments.StatusDialog", this);
                this.getView().addDependent(this._oDialog);
            }
            return this._oDialog;
        },
        _initFormControl() {
            const oStatusNewControl = sap.ui.getCore().byId("StatusNew")
            oStatusNewControl.setValueState("None");
            oStatusNewControl.setValueStateText(null);
        },

    };
}); 