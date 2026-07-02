import { LightningElement, wire } from 'lwc';
import getPortfolioAccount from '@salesforce/apex/PortfolioController.getPortfolioAccount';

export default class Portfolio extends LightningElement {
    account;
    error;

    @wire(getPortfolioAccount)
    wiredAccount({ error, data }) {
        if (data) {
            this.account = data;
            this.error = undefined;
        } else if (error) {
            this.error = this.reduceError(error);
            this.account = undefined;
        }
    }

    get hasAccount() {
        return this.account != null;
    }

    get showEmptyState() {
        return !this.hasAccount && !this.error;
    }

    get skills() {
        if (!this.account || !this.account.Skills__c) {
            return [];
        }
        return this.account.Skills__c.split(',')
            .map((skill) => skill.trim())
            .filter((skill) => skill.length > 0)
            .map((skill, index) => ({ label: skill, key: index }));
    }

    get emailLink() {
        return this.account && this.account.Email__c ? `mailto:${this.account.Email__c}` : '';
    }

    reduceError(error) {
        if (Array.isArray(error.body)) {
            return error.body.map((e) => e.message).join(', ');
        }
        if (error.body && typeof error.body.message === 'string') {
            return error.body.message;
        }
        return error.message;
    }
}
