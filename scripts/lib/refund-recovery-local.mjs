// Local test entrypoint; share the same TEST policy implementation.
export {
 prepareInformationRefundRecovery as prepareLocalRefundRecovery,
 evaluateInformationRecoveredAccess as evaluateLocalRecoveredAccess,
 informationRecoverySnapshot as recoverySnapshot
} from '../../worker/information-refund-recovery.mjs';
