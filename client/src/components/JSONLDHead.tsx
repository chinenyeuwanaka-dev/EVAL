import { useEffect } from "react";
import type { JSONLDEntity } from "@/lib/jsonld-schema";

interface JSONLDHeadProps {
  schemas: JSONLDEntity[];
}

export function JSONLDHead({ schemas }: JSONLDHeadProps) {
  useEffect(() => {
    // Add JSON-LD scripts to document head
    const scriptIds: string[] = [];

    schemas.forEach((schema, index) => {
      const scriptId = `jsonld-${index}`;
      let script = document.getElementById(scriptId) as HTMLScriptElement | null;

      if (!script) {
        script = document.createElement("script");
        script.id = scriptId;
        script.type = "application/ld+json";
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
        scriptIds.push(scriptId);
      }
    });

    // Cleanup: remove scripts on unmount
    return () => {
      scriptIds.forEach(id => {
        const script = document.getElementById(id);
        if (script) {
          script.remove();
        }
      });
    };
  }, [schemas]);

  return null;
}
