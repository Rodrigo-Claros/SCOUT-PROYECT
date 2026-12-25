
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "actividad": {
                  Row: {
                    "accion": string,"actor_id": string | null,"actor_nombre": string | null,"creado_en": string,"detalle": NonNullable<Json>,"entidad": string,"entidad_id": string | null,"espacio_id": string | null,"id": number
                  }
                  ComputedFields: never
                  Insert: {
                    "accion": string,"actor_id"?: string | null,"actor_nombre"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"entidad": string,"entidad_id"?: string | null,"espacio_id"?: string | null,"id"?: never
                  }
                  Update: {
                    "accion"?: string,"actor_id"?: string | null,"actor_nombre"?: string | null,"creado_en"?: string,"detalle"?: NonNullable<Json>,"entidad"?: string,"entidad_id"?: string | null,"espacio_id"?: string | null,"id"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "actividad_actor_id_fkey"
      columns: ["actor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "actividad_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    }
                  ]
                },"albumes": {
                  Row: {
                    "actualizado_en": string,"autor_id": string | null,"creado_en": string,"descripcion": string | null,"espacio_id": string,"evento_id": string | null,"fecha": string,"id": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"creado_en"?: string,"descripcion"?: string | null,"espacio_id": string,"evento_id"?: string | null,"fecha": string,"id"?: string,"titulo": string
                  }
                  Update: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"creado_en"?: string,"descripcion"?: string | null,"espacio_id"?: string,"evento_id"?: string | null,"fecha"?: string,"id"?: string,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "albumes_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "albumes_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "albumes_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "eventos"
      referencedColumns: ["id"]
    }
                  ]
                },"cursos": {
                  Row: {
                    "actualizado_en": string,"creado_en": string,"cupos": number | null,"descripcion": string | null,"espacio_id": string,"estado": Database["public"]['Enums']["estado_curso"],"id": string,"inicia_en": string | null,"inscripcion_url": string | null,"modalidad": string | null,"nombre": string,"termina_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"creado_en"?: string,"cupos"?: number | null,"descripcion"?: string | null,"espacio_id"?: string,"estado"?: Database["public"]['Enums']["estado_curso"],"id"?: string,"inicia_en"?: string | null,"inscripcion_url"?: string | null,"modalidad"?: string | null,"nombre": string,"termina_en"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"creado_en"?: string,"cupos"?: number | null,"descripcion"?: string | null,"espacio_id"?: string,"estado"?: Database["public"]['Enums']["estado_curso"],"id"?: string,"inicia_en"?: string | null,"inscripcion_url"?: string | null,"modalidad"?: string | null,"nombre"?: string,"termina_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "cursos_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    }
                  ]
                },"espacios": {
                  Row: {
                    "activo": boolean,"creado_en": string,"id": string,"nombre": string,"tipo": Database["public"]['Enums']["tipo_espacio"]
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"creado_en"?: string,"id": string,"nombre": string,"tipo": Database["public"]['Enums']["tipo_espacio"]
                  }
                  Update: {
                    "activo"?: boolean,"creado_en"?: string,"id"?: string,"nombre"?: string,"tipo"?: Database["public"]['Enums']["tipo_espacio"]
                  }
                  Relationships: [
                    
                  ]
                },"eventos": {
                  Row: {
                    "actualizado_en": string,"autor_id": string | null,"cancelado": boolean,"categoria": string,"creado_en": string,"cupos": number | null,"descripcion": string | null,"espacio_id": string,"estado": Database["public"]['Enums']["estado_contenido"],"hora_fin": string | null,"hora_inicio": string | null,"id": string,"imagen_id": string | null,"inicia_en": string,"inscripcion_detalle": string | null,"inscripcion_hasta": string | null,"inscripcion_url": string | null,"lugar": string | null,"motivo_cancelacion": string | null,"motivo_rechazo": string | null,"publicado_en": string | null,"requiere_inscripcion": boolean,"revisado_en": string | null,"revisado_por": string | null,"termina_en": string,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"cancelado"?: boolean,"categoria"?: string,"creado_en"?: string,"cupos"?: number | null,"descripcion"?: string | null,"espacio_id": string,"estado"?: Database["public"]['Enums']["estado_contenido"],"hora_fin"?: string | null,"hora_inicio"?: string | null,"id"?: string,"imagen_id"?: string | null,"inicia_en": string,"inscripcion_detalle"?: string | null,"inscripcion_hasta"?: string | null,"inscripcion_url"?: string | null,"lugar"?: string | null,"motivo_cancelacion"?: string | null,"motivo_rechazo"?: string | null,"publicado_en"?: string | null,"requiere_inscripcion"?: boolean,"revisado_en"?: string | null,"revisado_por"?: string | null,"termina_en": string,"titulo": string
                  }
                  Update: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"cancelado"?: boolean,"categoria"?: string,"creado_en"?: string,"cupos"?: number | null,"descripcion"?: string | null,"espacio_id"?: string,"estado"?: Database["public"]['Enums']["estado_contenido"],"hora_fin"?: string | null,"hora_inicio"?: string | null,"id"?: string,"imagen_id"?: string | null,"inicia_en"?: string,"inscripcion_detalle"?: string | null,"inscripcion_hasta"?: string | null,"inscripcion_url"?: string | null,"lugar"?: string | null,"motivo_cancelacion"?: string | null,"motivo_rechazo"?: string | null,"publicado_en"?: string | null,"requiere_inscripcion"?: boolean,"revisado_en"?: string | null,"revisado_por"?: string | null,"termina_en"?: string,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "eventos_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_imagen_id_fkey"
      columns: ["imagen_id"]
isOneToOne: false
      referencedRelation: "fotos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "eventos_revisado_por_fkey"
      columns: ["revisado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"fotos": {
                  Row: {
                    "actualizado_en": string,"album_id": string | null,"alto": number,"ancho": number,"bytes": number,"consentimiento_confirmado": boolean,"creado_en": string,"descripcion": string | null,"destacada": boolean,"espacio_id": string,"estado": Database["public"]['Enums']["estado_foto"],"id": string,"menores_identificables": boolean,"motivo_rechazo": string | null,"politica_revisada": boolean,"revisada_en": string | null,"revisada_por": string | null,"subida_por": string | null,"texto_alternativo": string,"titulo": string | null,"tomada_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"album_id"?: string | null,"alto": number,"ancho": number,"bytes": number,"consentimiento_confirmado"?: boolean,"creado_en"?: string,"descripcion"?: string | null,"destacada"?: boolean,"espacio_id": string,"estado"?: Database["public"]['Enums']["estado_foto"],"id"?: string,"menores_identificables"?: boolean,"motivo_rechazo"?: string | null,"politica_revisada"?: boolean,"revisada_en"?: string | null,"revisada_por"?: string | null,"subida_por"?: string | null,"texto_alternativo": string,"titulo"?: string | null,"tomada_en"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"album_id"?: string | null,"alto"?: number,"ancho"?: number,"bytes"?: number,"consentimiento_confirmado"?: boolean,"creado_en"?: string,"descripcion"?: string | null,"destacada"?: boolean,"espacio_id"?: string,"estado"?: Database["public"]['Enums']["estado_foto"],"id"?: string,"menores_identificables"?: boolean,"motivo_rechazo"?: string | null,"politica_revisada"?: boolean,"revisada_en"?: string | null,"revisada_por"?: string | null,"subida_por"?: string | null,"texto_alternativo"?: string,"titulo"?: string | null,"tomada_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "fotos_album_id_fkey"
      columns: ["album_id"]
isOneToOne: false
      referencedRelation: "albumes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fotos_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fotos_revisada_por_fkey"
      columns: ["revisada_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fotos_subida_por_fkey"
      columns: ["subida_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                },"inscripciones": {
                  Row: {
                    "actualizado_en": string,"consentimiento": boolean,"correo": string | null,"creado_en": string,"curso_id": string | null,"estado": Database["public"]['Enums']["estado_inscripcion"],"evento_id": string | null,"grupo": string | null,"id": string,"nombre": string,"telefono": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"consentimiento": boolean,"correo"?: string | null,"creado_en"?: string,"curso_id"?: string | null,"estado"?: Database["public"]['Enums']["estado_inscripcion"],"evento_id"?: string | null,"grupo"?: string | null,"id"?: string,"nombre": string,"telefono"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"consentimiento"?: boolean,"correo"?: string | null,"creado_en"?: string,"curso_id"?: string | null,"estado"?: Database["public"]['Enums']["estado_inscripcion"],"evento_id"?: string | null,"grupo"?: string | null,"id"?: string,"nombre"?: string,"telefono"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "inscripciones_curso_id_fkey"
      columns: ["curso_id"]
isOneToOne: false
      referencedRelation: "cursos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "inscripciones_evento_id_fkey"
      columns: ["evento_id"]
isOneToOne: false
      referencedRelation: "eventos"
      referencedColumns: ["id"]
    }
                  ]
                },"perfiles": {
                  Row: {
                    "activo": boolean,"actualizado_en": string,"cargo": string | null,"correo": string,"creado_en": string,"creado_por": string | null,"espacio_id": string,"id": string,"nombre": string,"rol": Database["public"]['Enums']["rol_usuario"],"ultima_actividad_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "activo"?: boolean,"actualizado_en"?: string,"cargo"?: string | null,"correo": string,"creado_en"?: string,"creado_por"?: string | null,"espacio_id": string,"id": string,"nombre": string,"rol": Database["public"]['Enums']["rol_usuario"],"ultima_actividad_en"?: string | null
                  }
                  Update: {
                    "activo"?: boolean,"actualizado_en"?: string,"cargo"?: string | null,"correo"?: string,"creado_en"?: string,"creado_por"?: string | null,"espacio_id"?: string,"id"?: string,"nombre"?: string,"rol"?: Database["public"]['Enums']["rol_usuario"],"ultima_actividad_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "perfiles_creado_por_fkey"
      columns: ["creado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "perfiles_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    }
                  ]
                },"publicaciones": {
                  Row: {
                    "actualizado_en": string,"autor_id": string | null,"categoria": string,"creado_en": string,"cuerpo": string | null,"espacio_id": string,"estado": Database["public"]['Enums']["estado_contenido"],"id": string,"motivo_rechazo": string | null,"portada_id": string | null,"publicado_en": string | null,"resumen": string | null,"revisado_en": string | null,"revisado_por": string | null,"slug": string,"subtitulo": string | null,"titulo": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"categoria"?: string,"creado_en"?: string,"cuerpo"?: string | null,"espacio_id": string,"estado"?: Database["public"]['Enums']["estado_contenido"],"id"?: string,"motivo_rechazo"?: string | null,"portada_id"?: string | null,"publicado_en"?: string | null,"resumen"?: string | null,"revisado_en"?: string | null,"revisado_por"?: string | null,"slug": string,"subtitulo"?: string | null,"titulo": string
                  }
                  Update: {
                    "actualizado_en"?: string,"autor_id"?: string | null,"categoria"?: string,"creado_en"?: string,"cuerpo"?: string | null,"espacio_id"?: string,"estado"?: Database["public"]['Enums']["estado_contenido"],"id"?: string,"motivo_rechazo"?: string | null,"portada_id"?: string | null,"publicado_en"?: string | null,"resumen"?: string | null,"revisado_en"?: string | null,"revisado_por"?: string | null,"slug"?: string,"subtitulo"?: string | null,"titulo"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "publicaciones_autor_id_fkey"
      columns: ["autor_id"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "publicaciones_espacio_id_fkey"
      columns: ["espacio_id"]
isOneToOne: false
      referencedRelation: "espacios"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "publicaciones_portada_id_fkey"
      columns: ["portada_id"]
isOneToOne: false
      referencedRelation: "fotos"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "publicaciones_revisado_por_fkey"
      columns: ["revisado_por"]
isOneToOne: false
      referencedRelation: "perfiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cancelar_evento":
{ Args: { "evento": string,"motivo": string }; Returns: undefined
                           }
          }
          Enums: {
            "estado_contenido": "borrador"|"en_revision"|"programado"|"publicado"|"rechazado"|"archivado","estado_curso": "proximamente"|"abierto"|"en_curso"|"finalizado","estado_foto": "pendiente"|"aprobada"|"rechazada","estado_inscripcion": "recibida"|"aceptada"|"en_espera"|"cancelada","rol_usuario": "admin_nacional"|"coordinador_rama"|"organizacion","tipo_espacio": "nacional"|"rama"|"organizacion"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "estado_contenido": ["borrador", "en_revision", "programado", "publicado", "rechazado", "archivado"],"estado_curso": ["proximamente", "abierto", "en_curso", "finalizado"],"estado_foto": ["pendiente", "aprobada", "rechazada"],"estado_inscripcion": ["recibida", "aceptada", "en_espera", "cancelada"],"rol_usuario": ["admin_nacional", "coordinador_rama", "organizacion"],"tipo_espacio": ["nacional", "rama", "organizacion"]
          }
        }
} as const
