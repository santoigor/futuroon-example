export abstract class ITransactionManager {
  abstract run<T>(callback: () => Promise<T>): Promise<T>;
}
