import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { IOllamaModel } from "../types/Ollama.types";

const OLLAMA_URL: string = "https://ai.nameless.app/api";

export interface IDownloadProgress {
    status: string;
    digest?: string;
    total?: number;
    completed?: number;
}

interface IDownloadModelParameters {
    modelName: string;
    callback?: () => void;
}

interface IDeleteModelParameters {
    modelName: string;
    callback?: () => void;
}

const getDownloadedModelsHandler = async (): Promise<IOllamaModel[]> => {
    try {
        const url = `${OLLAMA_URL}/tags`;
        const fetchResponse = await fetch(url, {
            method: "GET"
        });
        const result = await fetchResponse.json() as { models: IOllamaModel[]; };

        return result.models;
    } catch {
        return [];
    }
};

const deleteModelHandler = async (
    prevState: boolean | undefined,
    formData: FormData
): Promise<boolean> => {
    const modelName = formData.get("modelName") as string;

    try {
        const url = `${OLLAMA_URL}/delete`;
        const fetchResponse = await fetch(url, {
            method: "DELETE",
            body: JSON.stringify({
                name: modelName,
                stream: false
            })
        });

        await new Promise((res, _) => setTimeout(res, 5000));

        return fetchResponse.status === 200;
    } catch {
        return false;
    }
};

const useOllama = () => {
    const [models, fetchModels, isFetchingModels] = useActionState(
        getDownloadedModelsHandler,
        []
    );

    const [deleteSuccess, deleteModel, isDeletingModel] = useActionState(
        deleteModelHandler,
        undefined
    );

    const [downloadProgress, setDownloadProgress] = useState<IDownloadProgress | null>(null);

    const downloadModelHandler = async (
        prevState: boolean | undefined,
        formData: FormData
    ): Promise<boolean> => {
        const modelName = formData.get("modelName") as string;

        try {
            const url = `${OLLAMA_URL}/pull`;
            const fetchResponse = await fetch(url, {
                method: "POST",
                body: JSON.stringify({
                    name: modelName,
                    stream: true
                })
            });

            if (!fetchResponse.ok || !fetchResponse.body) {
                return false;
            }

            const reader = fetchResponse.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });

                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";

                for (const line of lines) {
                    if (!line.trim()) continue;

                    try {
                        const progress = JSON.parse(line) as IDownloadProgress;
                        setDownloadProgress(progress);
                    } catch { }
                }
            }

            return true;
        } catch {
            return false;
        } finally {
            setDownloadProgress(null);
        }
    };

    const [downloadSuccess, downloadModel, isDownloadingModel] = useActionState(
        downloadModelHandler,
        undefined
    );

    const downloadPercent = useMemo(() => {
        return downloadProgress?.total && downloadProgress?.completed
            ? Math.round((downloadProgress.completed / downloadProgress.total) * 100)
            : null;
    }, [downloadProgress]);

    useEffect(() => {
        if (deleteSuccess !== undefined && deleteSuccess !== false) {
            startTransition(() => {
                fetchModels();
            });
        }
    }, [deleteSuccess]);

    useEffect(() => {
        if (downloadSuccess !== undefined && downloadSuccess !== false) {
            startTransition(() => {
                fetchModels();
            });
        }
    }, [downloadSuccess]);

    return {
        models,
        fetchModels: () => startTransition(() => fetchModels()),
        isFetchingModels,
        deleteModel: ({ modelName, callback }: IDeleteModelParameters) => {
            const formData = new FormData();
            formData.append("modelName", modelName);
            startTransition(() => {
                deleteModel(formData);

                if (callback)
                    callback();
            });
        },
        deleteSuccess,
        isDeletingModel,
        downloadModel: ({ modelName, callback }: IDownloadModelParameters) => {
            const formData = new FormData();
            formData.append("modelName", modelName);
            startTransition(() => {
                downloadModel(formData);

                if (callback)
                    callback();
            });
        },
        downloadSuccess,
        isDownloadingModel,
        downloadProgress,
        downloadPercent,
    };
};

export default useOllama;